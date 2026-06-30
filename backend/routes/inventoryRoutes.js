import express from 'express';
import {
  getInventory,
  getInventoryItem,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem
} from '../controllers/inventoryController.js';
import { protect, managerOrAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getInventory)
  .post(protect, managerOrAdmin, createInventoryItem);

router.route('/:id')
  .get(protect, getInventoryItem)
  .put(protect, managerOrAdmin, updateInventoryItem)
  .delete(protect, managerOrAdmin, deleteInventoryItem);

export default router;