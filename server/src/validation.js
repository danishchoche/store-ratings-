import { HttpError } from './middleware/errors.js';

const roles = ['admin', 'user', 'owner'];

function readText(value, field) {
  if (typeof value !== 'string' || !value.trim() || value.includes('\0')) {
    throw new HttpError(400, `${field} must be a non-empty string.`);
  }
  return value.trim();
}

export function readEmail(value) {
  const email = readText(value, 'Email').toLowerCase();
  const [local, domain, extra] = email.split('@');
  const localPart = /^[a-z0-9.!#$%&'*+/=?^_\x60{|}~-]+$/;
  const domainLabel = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
  const labels = domain?.split('.') ?? [];
  if (extra !== undefined || email.length > 254 || local.length > 64 || !localPart.test(local)
      || local.startsWith('.') || local.endsWith('.') || local.includes('..')
      || labels.length < 2 || !labels.every((label) => domainLabel.test(label))) {
    throw new HttpError(400, 'Enter a valid email address.');
  }
  return email;
}

export function readPassword(value) {
  if (typeof value !== 'string' || [...value].length < 8 || [...value].length > 16
      || !/\p{Lu}/u.test(value) || !/[\p{P}\p{S}]/u.test(value)) {
    throw new HttpError(400, 'Password must be 8–16 characters with an uppercase letter and a special character.');
  }
  return value;
}

export function readCredentials(body) {
  const email = readEmail(body?.email);
  if (typeof body?.password !== 'string' || !body.password || Buffer.byteLength(body.password) > 72) {
    throw new HttpError(400, 'Enter a password.');
  }
  return { email, password: body.password };
}

export function readProfile(body) {
  const name = readText(body?.name, 'Name');
  const address = readText(body?.address, 'Address');
  if ([...name].length < 20 || [...name].length > 60) {
    throw new HttpError(400, 'Name must be 20–60 characters.');
  }
  if ([...address].length > 400) {
    throw new HttpError(400, 'Address must be at most 400 characters.');
  }
  return { name, address, email: readEmail(body?.email) };
}

export function readRole(role) {
  if (!roles.includes(role)) {
    throw new HttpError(400, 'Role must be admin, user, or owner.');
  }
  return role;
}

export function readId(value, field = 'ID') {
  if ((typeof value !== 'number' && typeof value !== 'string') || !/^\d+$/.test(String(value))
      || Number(value) < 1 || Number(value) > 2147483647) {
    throw new HttpError(400, `${field} must be a positive integer.`);
  }
  return Number(value);
}

export function readScore(value) {
  if (!Number.isInteger(value) || value < 1 || value > 5) {
    throw new HttpError(400, 'Rating must be a whole number from 1 to 5.');
  }
  return value;
}
