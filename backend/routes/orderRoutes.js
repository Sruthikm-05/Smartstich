import express from 'express';
import {
  createOrder,
  getOrders,
  getOrderById,
  updateOrder,
  deleteOrder,
  // Add the new aggregation functions
  getOrderAnalytics,
  getOrderStatistics,
  getOrderTimeline,
  getOrderForecast
} from '../controllers/orderController.js';
import { protect, managerOrAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

// ============= AGGREGATION & ANALYTICS ROUTES =============
// IMPORTANT: Place these BEFORE the /:id route to avoid conflicts
// These routes provide dashboard analytics and statistics

// Get complete order analytics (status distribution, trends, customer analysis)
router.get('/analytics', protect, getOrderAnalytics);

// Get real-time statistics (today, week, month comparisons)
router.get('/statistics', protect, getOrderStatistics);

// Get timeline data for charts (daily/weekly/monthly/yearly)
router.get('/timeline', protect, getOrderTimeline);

// Get order forecasting data (predictive analytics)
router.get('/forecast', protect, getOrderForecast);

// ============= CRUD ROUTES =============

// Get all orders (with pagination and filtering)
router.route('/')
  .post(protect, createOrder)
  .get(protect, getOrders);

// Get, update, delete single order by ID
router.route('/:id')
  .get(protect, getOrderById)
  .put(protect, managerOrAdmin, updateOrder)
  .delete(protect, managerOrAdmin, deleteOrder);

export default router;