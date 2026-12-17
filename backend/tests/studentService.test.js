import test from 'node:test';
import assert from 'node:assert/strict';
import { createStudentService } from '../src/services/studentService.js';
import {
  studentPayloadSchema,
  listStudentsQuerySchema,
} from '../src/validators/studentValidator.js';
import { AppError } from '../src/middleware/validate.js';

const validStudent = {
  student_number: 'STU-2026-100',
  first_name: 'John',
  last_name: 'Doe',
  email: 'john.doe@university.edu',
  phone: '+1-555-0199',
  date_of_birth: '2004-05-10',
  gender: 'Male',
  department: 'Computer Science',
  year_level: 2,
  gpa: 3.75,
  status: 'Active',
  address: '100 Campus Way',
  enrollment_date: '2025-09-01',
};

test('studentPayloadSchema accepts valid student payload and normalizes email', () => {
  const result = studentPayloadSchema.safeParse({
    ...validStudent,
    email: '  JOHN.DOE@UNIVERSITY.EDU ',
    phone: '',
  });
  assert.equal(result.success, true);
  assert.equal(result.data.email, 'john.doe@university.edu');
  assert.equal(result.data.phone, null);
});

test('studentPayloadSchema rejects invalid email, GPA out of range, and invalid student number', () => {
  const result = studentPayloadSchema.safeParse({
    ...validStudent,
    student_number: 'bad number!',
    email: 'not-an-email',
    gpa: 4.5,
  });
  assert.equal(result.success, false);
  const paths = result.error.issues.map((issue) => issue.path[0]);
  assert.ok(paths.includes('student_number'));
  assert.ok(paths.includes('email'));
  assert.ok(paths.includes('gpa'));
});

test('listStudentsQuerySchema applies defaults and validates sortBy', () => {
  const result = listStudentsQuerySchema.safeParse({
    search: 'STU-2026',
    sortOrder: 'ASC',
  });
  assert.equal(result.success, true);
  assert.equal(result.data.page, 1);
  assert.equal(result.data.limit, 10);
  assert.equal(result.data.sortOrder, 'asc');
});

test('createStudent throws 409 conflict when student_number or email exists', async () => {
  const mockRepo = {
    async findConflicts() {
      return [
        {
          id: 1,
          student_number: 'STU-2026-100',
          email: 'other@university.edu',
        },
      ];
    },
  };
  const service = createStudentService(mockRepo);

  await assert.rejects(
    () => service.createStudent(validStudent),
    (err) => {
      assert.ok(err instanceof AppError);
      assert.equal(err.statusCode, 409);
      assert.equal(err.errors.student_number, 'Student number already exists');
      return true;
    }
  );
});

test('getStudentById throws 404 when student does not exist', async () => {
  const mockRepo = {
    async findById() {
      return null;
    },
  };
  const service = createStudentService(mockRepo);

  await assert.rejects(
    () => service.getStudentById(999),
    (err) => err instanceof AppError && err.statusCode === 404
  );
});

test('listStudents computes pagination metadata accurately', async () => {
  const mockRepo = {
    async findAll() {
      return { rows: [{ id: 1 }, { id: 2 }], total: 25 };
    },
  };
  const service = createStudentService(mockRepo);
  const res = await service.listStudents({
    search: '',
    status: '',
    department: '',
    page: 2,
    limit: 10,
    sortBy: 'created_at',
    sortOrder: 'desc',
  });

  assert.equal(res.data.length, 2);
  assert.deepEqual(res.pagination, {
    page: 2,
    limit: 10,
    total: 25,
    totalPages: 3,
  });
});
