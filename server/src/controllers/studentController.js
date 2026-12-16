import { studentService } from '../services/studentService.js';

export const studentController = {
  async list(req, res, next) {
    try {
      const result = await studentService.listStudents(req.validated.query);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  },

  async stats(_req, res, next) {
    try {
      const data = await studentService.getDashboardStats();
      res.status(200).json({ data });
    } catch (error) {
      next(error);
    }
  },

  async getById(req, res, next) {
    try {
      const data = await studentService.getStudentById(req.validated.params.id);
      res.status(200).json({ data });
    } catch (error) {
      next(error);
    }
  },

  async create(req, res, next) {
    try {
      const data = await studentService.createStudent(req.validated.body);
      res.status(201).json({
        message: 'Student created successfully',
        data,
      });
    } catch (error) {
      next(error);
    }
  },

  async update(req, res, next) {
    try {
      const data = await studentService.updateStudent(
        req.validated.params.id,
        req.validated.body
      );
      res.status(200).json({
        message: 'Student updated successfully',
        data,
      });
    } catch (error) {
      next(error);
    }
  },

  async remove(req, res, next) {
    try {
      await studentService.deleteStudent(req.validated.params.id);
      res.status(200).json({
        message: 'Student deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  },
};
