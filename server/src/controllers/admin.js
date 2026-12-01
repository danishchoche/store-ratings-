import { pool } from '../db/pool.js';
import { createAccount } from '../db/users.js';
import { filters, orderBy } from '../db/listing.js';
import { HttpError } from '../middleware/errors.js';
import { readId, readProfile, readRole } from '../validation.js';

const userFields = { name: 'u.name', email: 'u.email', address: 'u.address', role: 'u.role' };
const storeFields = { name: 's.name', email: 's.email', address: 's.address' };

export async function dashboard(_request, response) {
  const { rows: [totals] } = await pool.query(
    `SELECT (SELECT count(*) FROM users)::integer AS users,
            (SELECT count(*) FROM stores)::integer AS stores,
            (SELECT count(*) FROM ratings)::integer AS ratings`,
  );
  response.json(totals);
}

export async function addUser(request, response) {
  const role = request.body?.role ?? 'user';
  const user = await createAccount(request.body, readRole(role));
  response.status(201).json({ user });
}

export async function listUsers(request, response) {
  const { where, values } = filters(request.query, userFields, ['u.name', 'u.email', 'u.address']);
  const sort = orderBy(request.query, userFields);
  const { rows } = await pool.query(
    `SELECT u.id, u.name, u.email, u.address, u.role
     FROM users u ${where} ORDER BY ${sort}, u.id`,
    values,
  );
  response.json({ users: rows });
}

export async function userDetails(request, response) {
  const id = readId(request.params.id);
  const { rows: [user] } = await pool.query(
    `SELECT u.id, u.name, u.email, u.address, u.role,
            s.id AS "storeId", s.name AS "storeName",
            (SELECT ROUND(AVG(score), 2)::float8 FROM ratings WHERE store_id = s.id) AS "averageRating"
     FROM users u LEFT JOIN stores s ON s.owner_id = u.id AND u.role = 'owner'
     WHERE u.id = $1`,
    [id],
  );
  if (!user) throw new HttpError(404, 'User not found.');
  response.json({ user });
}

export async function addStore(request, response) {
  const { name, email, address } = readProfile(request.body);
  const ownerId = request.body.ownerId == null ? null : readId(request.body.ownerId, 'Owner ID');
  const { rows: [store] } = await pool.query(
    `INSERT INTO stores (name, email, address, owner_id)
     SELECT $1, $2, $3, $4::integer
     WHERE $4 IS NULL OR EXISTS (SELECT 1 FROM users WHERE id = $4 AND role = 'owner')
     RETURNING id, name, email, address, owner_id AS "ownerId"`,
    [name, email, address, ownerId],
  );
  if (!store) throw new HttpError(400, 'Owner ID must belong to a Store Owner account.');
  response.status(201).json({ store });
}

export async function assignOwner(request, response) {
  const storeId = readId(request.params.id, 'Store ID');
  const ownerId = readId(request.body?.ownerId, 'Owner ID');
  const { rows: [store] } = await pool.query(
    `UPDATE stores SET owner_id = $2 WHERE id = $1
       AND EXISTS (SELECT 1 FROM users WHERE id = $2 AND role = 'owner')
     RETURNING id, name, email, address, owner_id AS "ownerId"`,
    [storeId, ownerId],
  );
  if (!store) {
    const existing = await pool.query('SELECT id FROM stores WHERE id = $1', [storeId]);
    if (!existing.rowCount) throw new HttpError(404, 'Store not found.');
    throw new HttpError(400, 'Owner ID must belong to a Store Owner account.');
  }
  response.json({ store });
}

export async function listStores(request, response) {
  const { where, values } = filters(request.query, storeFields, Object.values(storeFields));
  const sort = orderBy(request.query, { ...storeFields, averageRating: '"averageRating"' });
  const { rows } = await pool.query(
    `SELECT s.id, s.name, s.email, s.address, s.owner_id AS "ownerId",
            ROUND(AVG(r.score), 2)::float8 AS "averageRating"
     FROM stores s LEFT JOIN ratings r ON r.store_id = s.id
     ${where} GROUP BY s.id ORDER BY ${sort}, s.id`,
    values,
  );
  response.json({ stores: rows });
}
