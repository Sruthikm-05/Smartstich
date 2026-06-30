import express from 'express';
import {
  getWorkers,
  getWorkerById,
  createWorker,
  updateWorker,
  deleteWorker
} from '../controllers/workerController.js';
import { protect, managerOrAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getWorkers)
  .post(protect, managerOrAdmin, createWorker);

router.route('/:id')
  .get(protect, getWorkerById)
  .put(protect, managerOrAdmin, updateWorker)
  .delete(protect, managerOrAdmin, deleteWorker);

export default router;