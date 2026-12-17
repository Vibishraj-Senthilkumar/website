import { Router } from 'express';
import { studentController } from '../controllers/studentController.js';
import { validate } from '../middleware/validate.js';
import {
  listStudentsQuerySchema,
  studentIdParamSchema,
  studentPayloadSchema,
} from '../validators/studentValidator.js';

const router = Router();

router.get('/stats', studentController.stats);
router.get(
  '/',
  validate(listStudentsQuerySchema, 'query'),
  studentController.list
);
router.get(
  '/:id',
  validate(studentIdParamSchema, 'params'),
  studentController.getById
);
router.post(
  '/',
  validate(studentPayloadSchema, 'body'),
  studentController.create
);
router.put(
  '/:id',
  validate(studentIdParamSchema, 'params'),
  validate(studentPayloadSchema, 'body'),
  studentController.update
);
router.delete(
  '/:id',
  validate(studentIdParamSchema, 'params'),
  studentController.remove
);

export default router;
