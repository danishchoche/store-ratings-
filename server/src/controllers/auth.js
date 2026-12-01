import { randomUUID } from 'node:crypto';
import bcrypt from 'bcrypt';
import { pool } from '../db/pool.js';
import { createAccount } from '../db/users.js';
import { HttpError } from '../middleware/errors.js';
import { sessionLifetimeSeconds, signToken } from '../middleware/auth.js';
import { readCredentials, readPassword } from '../validation.js';

export async function signup(request, response) {
  const user = await createAccount(request.body, 'user');
  response.status(201).json({ user });
}

export async function login(request, response) {
  const { email, password } = readCredentials(request.body);
  const { rows: [account] } = await pool.query(
    'SELECT id, name, email, address, role, password_hash FROM users WHERE lower(email) = $1',
    [email],
  );
  if (!account || !await bcrypt.compare(password, account.password_hash)) {
    throw new HttpError(401, 'Invalid email or password.');
  }

  const sessionId = randomUUID();
  const token = signToken(account.id, sessionId);
  await pool.query('DELETE FROM auth_sessions WHERE expires_at <= now()');
  // Lock the account while opening a session so a password change can revoke it.
  const session = await pool.query(
    `INSERT INTO auth_sessions (id, user_id, expires_at)
     SELECT $1, id, now() + $4 * INTERVAL '1 second'
     FROM users WHERE id = $2 AND password_hash = $3 FOR UPDATE`,
    [sessionId, account.id, account.password_hash, sessionLifetimeSeconds],
  );
  if (!session.rowCount) throw new HttpError(401, 'Credentials changed. Sign in again.');

  const { password_hash, ...user } = account;
  response.json({ token, user });
}

export function currentUser(request, response) {
  response.json({ user: request.user });
}

export async function logout(request, response) {
  await pool.query('DELETE FROM auth_sessions WHERE id = $1', [request.sessionId]);
  response.status(204).end();
}

export async function changePassword(request, response) {
  const { currentPassword, newPassword } = request.body ?? {};
  if (typeof currentPassword !== 'string' || !currentPassword || Buffer.byteLength(currentPassword) > 72) {
    throw new HttpError(400, 'Enter your current password.');
  }
  const password = readPassword(newPassword);
  const { rows: [account] } = await pool.query('SELECT password_hash FROM users WHERE id = $1', [request.user.id]);
  if (!account || !await bcrypt.compare(currentPassword, account.password_hash)) {
    throw new HttpError(400, 'Current password is incorrect.');
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await client.query(
      'UPDATE users SET password_hash = $1 WHERE id = $2 AND password_hash = $3',
      [passwordHash, request.user.id, account.password_hash],
    );
    if (!result.rowCount) throw new HttpError(409, 'Password already changed. Sign in again.');
    await client.query('DELETE FROM auth_sessions WHERE user_id = $1', [request.user.id]);
    await client.query('COMMIT');
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
  response.status(204).end();
}
