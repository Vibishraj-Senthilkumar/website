import app from './app.js';
import { env } from './config/env.js';
import { checkDbConnection } from './config/db.js';

async function startServer() {
  try {
    await checkDbConnection();
    console.log(
      `Connected to PostgreSQL (${env.db.host}:${env.db.port}/${env.db.database})`
    );
  } catch (error) {
    console.warn(
      `Warning: PostgreSQL connection check failed (${error.message}). Server will still start, but DB endpoints will return 503 until PostgreSQL is available.`
    );
  }

  app.listen(env.port, () => {
    console.log(`Server listening on http://localhost:${env.port}`);
  });
}

startServer();
