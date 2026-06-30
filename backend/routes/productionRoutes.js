import express from 'express';
import {
  getProductions,
  getProductionById,
  createProduction,
  updateProduction,
  deleteProduction
} from '../controllers/productionController.js';
import { protect, managerOrAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getProductions)
  .post(protect, managerOrAdmin, createProduction);

router.route('/:id')
  .get(protect, getProductionById)
  .put(protect, managerOrAdmin, updateProduction)
  .delete(protect, managerOrAdmin, deleteProduction);

export default router;