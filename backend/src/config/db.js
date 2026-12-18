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

export function buildPgClientConfig(overrides = {}) {
  const ssl = buildPgSslConfig();

  if (env.db.connectionString && !overrides.database) {
    return {
      connectionString: env.db.connectionString,
      ssl,
      ...overrides,
    };
  }

  return {
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: overrides.database || env.db.database,
    ssl,
    ...overrides,
  };
}

export const pool = new Pool({
  ...buildPgClientConfig(),
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

// Prevent process crashes when serverless PostgreSQL (e.g. Neon) closes idle connections.
pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err.message);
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

export async function closeDbPool() {
  await pool.end();
}
