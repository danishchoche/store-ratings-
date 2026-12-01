import { Router } from 'express';
import { pool } from '../db/pool.js';

export const healthRouter = Router();

healthRouter.get('/', async (_request, response) => {
  try {
    await pool.query('SELECT 1');
    response.json({ status: 'ok', database: 'connected' });
  } catch (error) {
    console.error('PostgreSQL health check failed:', error.message);
    response.status(503).json({ status: 'unavailable', database: 'unreachable' });
  }
});
