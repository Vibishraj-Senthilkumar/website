import test from 'node:test';
import assert from 'node:assert/strict';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { studentPayloadSchema } from '../src/validators/studentValidator.js';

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

test('errorHandler maps PostgreSQL 42P01 missing table to 503', () => {
  const res = createMockRes();
  errorHandler({ code: '42P01' }, {}, res, () => {});

  assert.equal(res.statusCode, 503);
  assert.match(res.body.message, /Database schema is not initialized/);
});

test('errorHandler maps PostgreSQL 22008 date out of range to 400', () => {
  const res = createMockRes();
  errorHandler({ code: '22008' }, {}, res, () => {});

  assert.equal(res.statusCode, 400);
});

test('errorHandler maps PostgreSQL connection errors to 503', () => {
  const res = createMockRes();
  errorHandler({ code: 'ECONNREFUSED' }, {}, res, () => {});

  assert.equal(res.statusCode, 503);
});

test('studentPayloadSchema rejects impossible calendar dates like 2024-02-30', () => {
  const result = studentPayloadSchema.safeParse({
    student_number: 'STU-2026-100',
    first_name: 'John',
    last_name: 'Doe',
    email: 'john.doe@university.edu',
    department: 'Computer Science',
    year_level: 2,
    enrollment_date: '2024-02-30',
    date_of_birth: '2004-02-30',
  });

  assert.equal(result.success, false);
  const paths = result.error.issues.map((issue) => issue.path[0]);
  assert.ok(paths.includes('enrollment_date'));
  assert.ok(paths.includes('date_of_birth'));
});
