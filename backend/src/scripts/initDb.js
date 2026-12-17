import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import mysql from 'mysql2/promise';
import { env } from '../config/env.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..', '..', '..');

function stripDbSelection(sql) {
  return sql
    .replace(/CREATE\s+DATABASE[\s\S]*?;/gi, '')
    .replace(/USE\s+[^;]+;/gi, '')
    .trim();
}

async function initDatabase() {
  const schemaPath = path.join(rootDir, 'database', 'schema.sql');
  const seedPath = path.join(rootDir, 'database', 'seed.sql');

  const rawSchemaSql = await fs.readFile(schemaPath, 'utf8');
  const rawSeedSql = await fs.readFile(seedPath, 'utf8');

  const sslConfig = env.db.ssl
    ? { rejectUnauthorized: env.db.sslRejectUnauthorized }
    : undefined;

  // Attempt creating the configured database if privileges allow (local/root).
  // Managed cloud MySQL providers often pre-create DB_NAME and disallow CREATE DATABASE.
  try {
    const adminConn = await mysql.createConnection({
      host: env.db.host,
      port: env.db.port,
      user: env.db.user,
      password: env.db.password,
      ssl: sslConfig,
    });
    try {
      await adminConn.query(
        `CREATE DATABASE IF NOT EXISTS \`${env.db.database.replace(/`/g, '')}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`
      );
    } finally {
      await adminConn.end();
    }
  } catch (err) {
    console.warn(`Skipping CREATE DATABASE (${err.message}); connecting directly to ${env.db.database}...`);
  }

  const connection = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: env.db.database,
    ssl: sslConfig,
    multipleStatements: true,
  });

  try {
    console.log(`Executing schema on database "${env.db.database}"...`);
    await connection.query(stripDbSelection(rawSchemaSql));
    console.log('Executing sample seed data...');
    await connection.query(stripDbSelection(rawSeedSql));
    console.log('Database initialized successfully!');
  } finally {
    await connection.end();
  }
}

initDatabase().catch((err) => {
  console.error('Database initialization failed:', err.message);
  process.exit(1);
});
