import express from 'express';
import { getSummary, getMonthlyReport } from '../controllers/reportController.js';
import { protect, managerOrAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/summary', protect, getSummary);
router.get('/monthly', protect, managerOrAdmin, getMonthlyReport);

export default router;