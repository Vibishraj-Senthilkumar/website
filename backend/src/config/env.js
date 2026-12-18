import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const envPath = path.resolve(__dirname, '..', '..', '.env');

dotenv.config({ path: envPath });

const rawOrigins =
  process.env.CLIENT_ORIGIN ||
  'http://localhost:5173,https://transcendent-haupia-10c25d.netlify.app';
const clientOrigins = rawOrigins
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

function parseDbConfig() {
  const connectionUrl = (
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    ''
  ).trim();

  if (connectionUrl) {
    const parsed = new URL(connectionUrl);
    const sslMode = (
      parsed.searchParams.get('sslmode') ||
      parsed.searchParams.get('ssl-mode') ||
      ''
    ).toLowerCase();
    const sslParam = parsed.searchParams.get('ssl');
    const isManagedCloudHost =
      parsed.hostname.endsWith('.neon.tech') ||
      parsed.hostname.endsWith('.render.com');

    const urlRequestsSsl =
      sslParam === 'true' ||
      sslParam === '1' ||
      ['require', 'verify-ca', 'verify-full', 'no-verify'].includes(sslMode) ||
      isManagedCloudHost;

    const urlDisablesVerify = sslMode === 'no-verify';
    const sslEnabled =
      process.env.DB_SSL === 'false'
        ? false
        : process.env.DB_SSL === 'true' || urlRequestsSsl;

    return {
      connectionString: connectionUrl,
      host: parsed.hostname || '127.0.0.1',
      port: Number(parsed.port) || 5432,
      user: decodeURIComponent(parsed.username || 'postgres'),
      password: decodeURIComponent(parsed.password || ''),
      database: parsed.pathname.replace(/^\/+/, '') || 'student_management',
      maintenanceDatabase: process.env.DB_MAINTENANCE_NAME || 'postgres',
      ssl: sslEnabled,
      sslRejectUnauthorized:
        process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false' && !urlDisablesVerify,
    };
  }

  return {
    connectionString: null,
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 5432,
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'student_management',
    maintenanceDatabase: process.env.DB_MAINTENANCE_NAME || 'postgres',
    ssl: process.env.DB_SSL === 'true',
    sslRejectUnauthorized: process.env.DB_SSL_REJECT_UNAUTHORIZED !== 'false',
  };
}

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  clientOrigin: clientOrigins[0] || 'http://localhost:5173',
  clientOrigins,
  db: parseDbConfig(),
};
