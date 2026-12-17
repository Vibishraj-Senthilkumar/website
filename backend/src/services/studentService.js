import { studentRepository } from '../repositories/studentRepository.js';
import { AppError } from '../middleware/validate.js';

function checkDuplicates(conflicts, payload) {
  if (!conflicts || conflicts.length === 0) return;

  const errors = {};
  for (const row of conflicts) {
    if (
      row.student_number.toLowerCase() === payload.student_number.toLowerCase()
    ) {
      errors.student_number = 'Student number already exists';
    }
    if (row.email.toLowerCase() === payload.email.toLowerCase()) {
      errors.email = 'Email address is already registered';
    }
  }

  if (Object.keys(errors).length > 0) {
    throw new AppError('Duplicate entry', 409, errors);
  }
}

export function createStudentService(repo = studentRepository) {
  return {
    async listStudents(query) {
      const { rows, total } = await repo.findAll(query);
      const totalPages = Math.max(1, Math.ceil(total / query.limit));

      return {
        data: rows,
        pagination: {
          page: query.page,
          limit: query.limit,
          total,
          totalPages,
        },
      };
    },

    async getStudentById(id) {
      const student = await repo.findById(id);
      if (!student) {
        throw new AppError('Student not found', 404);
      }
      return student;
    },

    async createStudent(payload) {
      const conflicts = await repo.findConflicts({
        student_number: payload.student_number,
        email: payload.email,
      });
      checkDuplicates(conflicts, payload);
      return repo.create(payload);
    },

    async updateStudent(id, payload) {
      const existing = await repo.findById(id);
      if (!existing) {
        throw new AppError('Student not found', 404);
      }

      const conflicts = await repo.findConflicts({
        student_number: payload.student_number,
        email: payload.email,
        excludeId: id,
      });
      checkDuplicates(conflicts, payload);

      return repo.update(id, payload);
    },

    async deleteStudent(id) {
      const deleted = await repo.remove(id);
      if (!deleted) {
        throw new AppError('Student not found', 404);
      }
    },

    async getDashboardStats() {
      return repo.getStats();
    },
  };
}

export const studentService = createStudentService();
