import asyncHandler from 'express-async-handler';
import Order from '../models/Order.js';
import Worker from '../models/Worker.js';
import Production from '../models/Production.js';
import Invoice from '../models/Invoice.js';

// @desc    Get dashboard summary
// @route   GET /api/reports/summary
const getSummary = asyncHandler(async (req, res) => {
  const totalOrders = await Order.countDocuments();
  const pendingOrders = await Order.countDocuments({ status: 'pending' });
  const inProduction = await Order.countDocuments({ status: 'in-production' });
  const completedOrders = await Order.countDocuments({ status: 'completed' });
  const totalWorkers = await Worker.countDocuments();
  const availableWorkers = await Worker.countDocuments({ isAvailable: true });
  const totalInvoices = await Invoice.countDocuments();
  const paidInvoices = await Invoice.countDocuments({ status: 'paid' });
  const unpaidAmount = await Invoice.aggregate([
    { $match: { status: { $ne: 'paid' } } },
    { $group: { _id: null, total: { $sum: '$total' } } }
  ]);

  res.json({
    orders: { total: totalOrders, pending: pendingOrders, inProduction, completed: completedOrders },
    workers: { total: totalWorkers, available: availableWorkers },
    invoices: { total: totalInvoices, paid: paidInvoices, unpaid: unpaidAmount[0]?.total || 0 }
  });
});

// @desc    Get monthly production report
// @route   GET /api/reports/monthly
const getMonthlyReport = asyncHandler(async (req, res) => {
  const year = req.query.year || new Date().getFullYear();
  const month = req.query.month || new Date().getMonth() + 1;

  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59);

  const ordersCompleted = await Order.find({
    status: 'completed',
    updatedAt: { $gte: start, $lte: end }
  }).countDocuments();

  const productionHours = await Production.aggregate([
    { $match: { endTime: { $ne: null }, endTime: { $gte: start, $lte: end } } },
    { $group: { _id: null, totalHours: { $sum: { $divide: [{ $subtract: ['$endTime', '$startTime'] }, 3600000] } } } }
  ]);

  const invoicesGenerated = await Invoice.find({
    createdAt: { $gte: start, $lte: end }
  }).countDocuments();

  const revenue = await Invoice.aggregate([
    { $match: { status: 'paid', createdAt: { $gte: start, $lte: end } } },
    { $group: { _id: null, total: { $sum: '$total' } } }
  ]);

  res.json({
    month: `${year}-${month}`,
    ordersCompleted,
    productionHours: productionHours[0]?.totalHours || 0,
    invoicesGenerated,
    revenue: revenue[0]?.total || 0
  });
});

export { getSummary, getMonthlyReport };