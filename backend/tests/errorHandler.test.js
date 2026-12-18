import test from 'node:test';
import assert from 'node:assert/strict';
import { errorHandler } from '../src/middleware/errorHandler.js';

function createMockRes() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test('errorHandler maps PostgreSQL 23505 student_number violation to 409', () => {
  const res = createMockRes();
  errorHandler(
    { code: '23505', constraint: 'idx_student_number' },
    {},
    res,
    () => {}
  );

  assert.equal(res.statusCode, 409);
  assert.deepEqual(res.body, {
    message: 'Duplicate entry',
    errors: { student_number: 'Student number already exists' },
  });
});

test('errorHandler maps PostgreSQL 23505 email violation via detail to 409', () => {
  const res = createMockRes();
  errorHandler(
    { code: '23505', detail: 'Key (email)=(test@university.edu) already exists.' },
    {},
    res,
    () => {}
  );

  assert.equal(res.statusCode, 409);
  assert.deepEqual(res.body, {
    message: 'Duplicate entry',
    errors: { email: 'Email address is already registered' },
  });
});
