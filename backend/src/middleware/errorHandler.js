import { AppError } from './validate.js';
import { env } from '../config/env.js';

const PG_UNAVAILABLE_CODES = new Set([
  'ECONNREFUSED',
  'ENOTFOUND',
  'ETIMEDOUT',
  'ECONNRESET',
  '57P01',
  '57P02',
  '57P03',
  '08000',
  '08003',
  '08006',
]);

/**
 * Centralized Express error handler mapping application and PostgreSQL errors
 * to clean, consistent HTTP JSON responses.
 */
export function errorHandler(err, _req, res, _next) {
  if (err instanceof AppError) {
    const body = { message: err.message };
    if (err.errors) {
      body.errors = err.errors;
    }
    return res.status(err.statusCode).json(body);
  }

  // PostgreSQL unique violation (student_number or email)
  if (err?.code === '23505') {
    const constraint = err.constraint || '';
    const detail = err.detail || '';
    const errors = {};

    if (
      constraint.includes('student_number') ||
      detail.includes('(student_number)')
    ) {
      errors.student_number = 'Student number already exists';
    } else if (constraint.includes('email') || detail.includes('(email)')) {
      errors.email = 'Email address is already registered';
    } else {
      errors.form = 'Duplicate record already exists';
    }

    return res.status(409).json({
      message: 'Duplicate entry',
      errors,
    });
  }

  // PostgreSQL missing table / schema not initialized
  if (err?.code === '42P01') {
    return res.status(503).json({
      message:
        'Database schema is not initialized. Run "npm run db:init" or execute database/schema.sql.',
    });
  }

  // PostgreSQL invalid input syntax or out-of-range date/number
  if (err?.code === '22P02' || err?.code === '22008' || err?.code === '23514') {
    return res.status(400).json({
      message: 'Invalid data format or constraint violation',
    });
  }

  // PostgreSQL connectivity / Neon wake-up / transient shutdown errors
  if (PG_UNAVAILABLE_CODES.has(err?.code)) {
    return res.status(503).json({
      message: 'Database is temporarily unavailable. Please retry shortly.',
    });
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON payload' });
  }

  if (env.nodeEnv !== 'test') {
    console.error('Unhandled error:', err);
  }

  return res.status(500).json({
    message: 'Internal server error',
  });
}
