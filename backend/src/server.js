import app from './app.js';
import { env } from './config/env.js';
import { checkDbConnection, closeDbPool } from './config/db.js';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function connectWithRetry(retries = 3, delayMs = 2000) {
  for (let attempt = 1; attempt <= retries; attempt += 1) {
    try {
      await checkDbConnection();
      console.log(
        `Connected to PostgreSQL (${env.db.host}:${env.db.port}/${env.db.database})`
      );
      return true;
    } catch (error) {
      if (attempt < retries) {
        console.warn(
          `PostgreSQL connection attempt ${attempt} failed (${error.message}). Retrying...`
        );
        await sleep(delayMs);
      } else {
        console.warn(
          `Warning: PostgreSQL connection check failed (${error.message}). Server will still start, but DB endpoints will return 503 until PostgreSQL is available.`
        );
      }
    }
  }
  return false;
}

async function startServer() {
  await connectWithRetry();

  const server = app.listen(env.port, '0.0.0.0', () => {
    const publicUrl =
      process.env.RENDER_EXTERNAL_URL || `http://localhost:${env.port}`;
    console.log(`Server listening on ${publicUrl} (port ${env.port})`);
  });

  const shutdown = (signal) => {
    console.log(`${signal} received. Closing HTTP server...`);
    server.close(async () => {
      await closeDbPool().catch(() => {});
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

process.on('unhandledRejection', (reason) => {
  console.error('Unhandled Promise Rejection:', reason);
});

startServer();
