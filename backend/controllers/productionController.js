import asyncHandler from 'express-async-handler';
import Production from '../models/Production.js';
import Order from '../models/Order.js';

// @desc    Get all production records
// @route   GET /api/production
const getProductions = asyncHandler(async (req, res) => {
  const productions = await Production.find({})
    .populate('order', 'orderNumber')
    .populate('worker', 'name');
  res.json(productions);
});

// @desc    Get production by ID
// @route   GET /api/production/:id
const getProductionById = asyncHandler(async (req, res) => {
  const production = await Production.findById(req.params.id)
    .populate('order')
    .populate('worker');
  if (production) {
    res.json(production);
  } else {
    res.status(404);
    throw new Error('Production record not found');
  }
});

// @desc    Create production record
// @route   POST /api/production
const createProduction = asyncHandler(async (req, res) => {
  const { order, stage, worker, startTime, status } = req.body;
  const production = new Production({ order, stage, worker, startTime, status });
  const created = await production.save();

  // Update order status if first production stage
  if (stage === 'cutting') {
    await Order.findByIdAndUpdate(order, { status: 'in-production' });
  }
  res.status(201).json(created);
});

// @desc    Update production record
// @route   PUT /api/production/:id
const updateProduction = asyncHandler(async (req, res) => {
  const production = await Production.findById(req.params.id);
  if (production) {
    production.stage = req.body.stage || production.stage;
    production.worker = req.body.worker || production.worker;
    production.startTime = req.body.startTime || production.startTime;
    production.endTime = req.body.endTime || production.endTime;
    production.status = req.body.status || production.status;
    production.notes = req.body.notes || production.notes;
    const updated = await production.save();

    // If all stages completed, maybe update order status – but we'll handle elsewhere
    res.json(updated);
  } else {
    res.status(404);
    throw new Error('Production record not found');
  }
});

// @desc    Delete production record
// @route   DELETE /api/production/:id
const deleteProduction = asyncHandler(async (req, res) => {
  const production = await Production.findById(req.params.id);
  if (production) {
    await production.deleteOne();
    res.json({ message: 'Production record removed' });
  } else {
    res.status(404);
    throw new Error('Production record not found');
  }
});

export { getProductions, getProductionById, createProduction, updateProduction, deleteProduction };