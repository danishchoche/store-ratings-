import jwt from 'jsonwebtoken';
import { pool } from '../db/pool.js';
import { HttpError } from './errors.js';
import { readId } from '../validation.js';

const issuer = 'store-ratings';
const sessionIdPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
export const sessionLifetimeSeconds = 3600;

export function signToken(userId, sessionId) {
  return jwt.sign({}, process.env.JWT_SECRET, {
    algorithm: 'HS256',
    issuer,
    subject: String(userId),
    jwtid: sessionId,
    expiresIn: sessionLifetimeSeconds,
  });
}

export async function authenticate(request, _response, next) {
  const token = request.get('Authorization')?.match(/^Bearer (\S+)$/i)?.[1];
  let claims;
  let userId;
  try {
    claims = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'], issuer });
    userId = readId(claims.sub);
    if (typeof claims.jti !== 'string' || !sessionIdPattern.test(claims.jti) || !Number.isInteger(claims.exp)) {
      throw new Error('Invalid session claims.');
    }
  } catch {
    throw new HttpError(401, 'Sign in with a valid token.');
  }

  const { rows } = await pool.query(
    `SELECT u.id, u.name, u.email, u.address, u.role
     FROM auth_sessions s JOIN users u ON u.id = s.user_id
     WHERE s.id = $1 AND u.id = $2 AND s.expires_at > now()`,
    [claims.jti, userId],
  );
  if (!rows.length) throw new HttpError(401, 'Session has ended. Sign in again.');

  request.user = rows[0];
  request.sessionId = claims.jti;
  next();
}

export function allowRoles(...roles) {
  return (request, _response, next) => {
    if (!roles.includes(request.user.role)) {
      throw new HttpError(403, 'Your account does not have access to this action.');
    }
    next();
  };
}
