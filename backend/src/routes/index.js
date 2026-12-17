import { Router } from 'express';
import studentRoutes from './studentRoutes.js';
import { checkDbConnection } from '../config/db.js';

const router = Router();

router.get('/health', async (_req, res) => {
  try {
    await checkDbConnection();
    res.status(200).json({ status: 'ok', db: 'connected' });
  } catch (error) {
    res.status(503).json({
      status: 'degraded',
      db: 'disconnected',
      message: error.message,
    });
  }
});

router.use('/students', studentRoutes);

export default router;
