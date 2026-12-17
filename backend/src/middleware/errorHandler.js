import { AppError } from './validate.js';
import { env } from '../config/env.js';

/**
 * Centralized Express error handler mapping application and MySQL errors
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

  // MySQL duplicate unique key (student_number or email)
  if (err?.code === 'ER_DUP_ENTRY') {
    const message = err.sqlMessage || '';
    const errors = {};
    if (message.includes('idx_student_number') || message.includes('student_number')) {
      errors.student_number = 'Student number already exists';
    } else if (message.includes('idx_email') || message.includes('email')) {
      errors.email = 'Email address is already registered';
    } else {
      errors.form = 'Duplicate record already exists';
    }

    return res.status(409).json({
      message: 'Duplicate entry',
      errors,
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
