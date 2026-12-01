import { createAccount } from '../db/users.js';
import { pool } from '../db/pool.js';
import { HttpError } from '../middleware/errors.js';

try {
  const user = await createAccount({
    name: process.env.ADMIN_NAME,
    email: process.env.ADMIN_EMAIL,
    address: process.env.ADMIN_ADDRESS,
    password: process.env.ADMIN_PASSWORD,
  }, 'admin');
  console.log(`Administrator created (ID ${user.id}).`);
} catch (error) {
  console.error(error instanceof HttpError ? error.message : error.code === '23505'
    ? 'An account with that email already exists.'
    : `Unable to create administrator: ${error.message}`);
  process.exitCode = 1;
} finally {
  await pool.end();
}
