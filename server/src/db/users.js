import bcrypt from 'bcrypt';
import { pool } from './pool.js';
import { readPassword, readProfile } from '../validation.js';

export async function createAccount(body, role) {
  const { name, email, address } = readProfile(body);
  const passwordHash = await bcrypt.hash(readPassword(body.password), 12);
  const { rows } = await pool.query(
    `INSERT INTO users (name, email, address, password_hash, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id, name, email, address, role`,
    [name, email, address, passwordHash, role],
  );
  return rows[0];
}
