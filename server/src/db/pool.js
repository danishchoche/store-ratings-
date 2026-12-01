import pg from 'pg';

// pg reads the PGHOST, PGPORT, PGDATABASE, PGUSER, and PGPASSWORD variables.
export const pool = new pg.Pool({ connectionTimeoutMillis: 3000 });

pool.on('error', (error) => {
  console.error('Idle PostgreSQL connection error:', error.message);
});
