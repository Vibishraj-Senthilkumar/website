import pg from 'pg';
import { env } from './env.js';

const { Pool, types } = pg;

// Return PostgreSQL DATE columns (OID 1082) as 'YYYY-MM-DD' strings to avoid timezone shifts.
types.setTypeParser(1082, (val) => val);

export function buildPgSslConfig() {
  return env.db.ssl
    ? { rejectUnauthorized: env.db.sslRejectUnauthorized }
    : false;
}

export const pool = new Pool({
  host: env.db.host,
  port: env.db.port,
  user: env.db.user,
  password: env.db.password,
  database: env.db.database,
  ssl: buildPgSslConfig(),
  max: 10,
  idleTimeoutMillis: 30000,
});

/**
 * Verify PostgreSQL connectivity using a lightweight query.
 */
export async function checkDbConnection() {
  const client = await pool.connect();
  try {
    await client.query('SELECT 1');
    return true;
  } finally {
    client.release();
  }
}
