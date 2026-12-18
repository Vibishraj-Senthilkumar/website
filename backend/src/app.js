import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { env } from './config/env.js';
import apiRouter from './routes/index.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';
import { AppError } from './middleware/validate.js';

function isOriginAllowed(origin, allowedPatterns) {
  return allowedPatterns.some((pattern) => {
    if (pattern === '*' || pattern === origin) return true;
    if (!pattern.includes('*')) return false;
    const escaped = pattern.replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '[^/]+');
    return new RegExp(`^${escaped}$`, 'i').test(origin);
  });
}

const app = express();

// Render terminates TLS at its reverse proxy and forwards client headers.
app.set('trust proxy', 1);

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) return callback(null, true);
      const normalized = origin.replace(/\/+$/, '');
      if (isOriginAllowed(normalized, env.clientOrigins)) {
        return callback(null, true);
      }
      return callback(new AppError(`CORS blocked for origin: ${origin}`, 403));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  })
);
app.use(express.json({ limit: '1mb' }));

if (env.nodeEnv !== 'test') {
  app.use(morgan('dev'));
}

app.get('/', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'EduTrack Student Management API',
    health: '/api/health',
  });
});

app.use('/api', apiRouter);
app.use(notFound);
app.use(errorHandler);

export default app;
