import { pool } from '../db/pool.js';
import { orderBy } from '../db/listing.js';

export async function dashboard(request, response) {
  const sort = orderBy(request.query, {
    name: 'u.name', email: 'u.email', address: 'u.address', score: 'r.score',
  });
  const { rows } = await pool.query(
    `SELECT s.id AS "storeId", s.name AS "storeName", s.address AS "storeAddress",
            ROUND(AVG(r.score) OVER (), 2)::float8 AS "averageRating",
            u.id, u.name, u.email, u.address, r.score
     FROM stores s LEFT JOIN ratings r ON r.store_id = s.id
     LEFT JOIN users u ON u.id = r.user_id
     WHERE s.owner_id = $1 ORDER BY ${sort}, u.id`,
    [request.user.id],
  );
  const first = rows[0];
  const store = first ? {
    id: first.storeId,
    name: first.storeName,
    address: first.storeAddress,
    averageRating: first.averageRating,
  } : null;
  const users = rows.filter(({ id }) => id !== null).map(({ id, name, email, address, score }) => ({
    id, name, email, address, score,
  }));
  response.json({ store, users });
}
