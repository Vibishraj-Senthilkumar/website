import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { env } from '../config/env.js';
import { buildPgClientConfig } from '../config/db.js';

const { Client } = pg;

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..', '..', '..');

function quoteIdent(identifier) {
  return `"${String(identifier).replace(/"/g, '""')}"`;
}

async function initDatabase() {
  const schemaPath = path.join(rootDir, 'database', 'schema.sql');
  const seedPath = path.join(rootDir, 'database', 'seed.sql');

  const schemaSql = await fs.readFile(schemaPath, 'utf8');
  const seedSql = await fs.readFile(seedPath, 'utf8');

  // Attempt creating the configured database if privileges allow (local/admin).
  // Managed cloud PostgreSQL providers (such as Neon) pre-create the database and disallow CREATE DATABASE.
  const adminClient = new Client(
    buildPgClientConfig({ database: env.db.maintenanceDatabase })
  );

  try {
    await adminClient.connect();
    const existsResult = await adminClient.query(
      'SELECT 1 FROM pg_database WHERE datname = $1',
      [env.db.database]
    );
    if (existsResult.rowCount === 0) {
      await adminClient.query(`CREATE DATABASE ${quoteIdent(env.db.database)}`);
      console.log(`Created database "${env.db.database}".`);
    }
  } catch (err) {
    console.warn(
      `Skipping CREATE DATABASE (${err.message}); connecting directly to ${env.db.database}...`
    );
  } finally {
    await adminClient.end().catch(() => {});
  }

  const client = new Client(buildPgClientConfig());

  await client.connect();
  try {
    console.log(`Executing schema on database "${env.db.database}"...`);
    await client.query(schemaSql);
    console.log('Executing sample seed data...');
    await client.query(seedSql);
    console.log('Database initialized successfully!');
  } finally {
    await client.end();
  }
}

initDatabase().catch((err) => {
  console.error('Database initialization failed:', err.message);
  process.exit(1);
});
