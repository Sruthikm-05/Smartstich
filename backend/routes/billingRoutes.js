import express from 'express';
import {
  getInvoices,
  getInvoiceById,
  createInvoice,
  updateInvoice,
  deleteInvoice
} from '../controllers/billingController.js';
import { protect, managerOrAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.route('/')
  .get(protect, getInvoices)
  .post(protect, managerOrAdmin, createInvoice);

router.route('/:id')
  .get(protect, getInvoiceById)
  .put(protect, managerOrAdmin, updateInvoice)
  .delete(protect, managerOrAdmin, deleteInvoice);

export default router;