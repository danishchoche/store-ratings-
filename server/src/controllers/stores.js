import { pool } from '../db/pool.js';
import { filters, orderBy } from '../db/listing.js';
import { HttpError } from '../middleware/errors.js';
import { readId, readScore } from '../validation.js';

const fields = { name: 's.name', address: 's.address' };

export async function listStores(request, response) {
  const { where, values } = filters(request.query, fields, Object.values(fields), [request.user.id]);
  const sort = orderBy(request.query, {
    ...fields,
    averageRating: '"averageRating"',
    myRating: '"myRating"',
  });
  const { rows } = await pool.query(
    `SELECT s.id, s.name, s.address,
            ROUND(AVG(r.score), 2)::float8 AS "averageRating",
            MAX(r.score) FILTER (WHERE r.user_id = $1) AS "myRating"
     FROM stores s LEFT JOIN ratings r ON r.store_id = s.id
     ${where} GROUP BY s.id ORDER BY ${sort}, s.id`,
    values,
  );
  response.json({ stores: rows });
}

export async function saveRating(request, response) {
  const storeId = readId(request.params.id, 'Store ID');
  const score = readScore(request.body?.score);
  const { rows: [rating] } = await pool.query(
    `INSERT INTO ratings (user_id, store_id, score)
     SELECT $1, id, $3 FROM stores WHERE id = $2
     ON CONFLICT (user_id, store_id) DO UPDATE SET score = EXCLUDED.score
     RETURNING id, store_id AS "storeId", score`,
    [request.user.id, storeId, score],
  );
  if (!rating) throw new HttpError(404, 'Store not found.');
  response.json({ rating });
}
