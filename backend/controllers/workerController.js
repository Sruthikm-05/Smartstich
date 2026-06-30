import asyncHandler from 'express-async-handler';
import Worker from '../models/Worker.js';

// @desc    Get all workers for logged-in user
// @route   GET /api/workers
const getWorkers = asyncHandler(async (req, res) => {
  const workers = await Worker.find({ user: req.user._id })
    .populate('assignedOrder', 'orderNumber')
    .sort({ createdAt: -1 });
  res.json(workers);
});

// @desc    Get worker by ID (verify ownership)
// @route   GET /api/workers/:id
const getWorkerById = asyncHandler(async (req, res) => {
  const worker = await Worker.findOne({ 
    _id: req.params.id, 
    user: req.user._id 
  }).populate('assignedOrder');
  
  if (worker) {
    res.json(worker);
  } else {
    res.status(404);
    throw new Error('Worker not found');
  }
});

// @desc    Create new worker
// @route   POST /api/workers
const createWorker = asyncHandler(async (req, res) => {
  const { name, skill, hourlyWage } = req.body;
  
  // Check if worker name already exists for this user
  const existingWorker = await Worker.findOne({ 
    user: req.user._id, 
    name 
  });
  
  if (existingWorker) {
    res.status(400);
    throw new Error('Worker with this name already exists');
  }
  
  const worker = new Worker({ 
    user: req.user._id,
    name, 
    skill, 
    hourlyWage 
  });
  
  const createdWorker = await worker.save();
  res.status(201).json(createdWorker);
});

// @desc    Update worker (verify ownership)
// @route   PUT /api/workers/:id
const updateWorker = asyncHandler(async (req, res) => {
  const worker = await Worker.findOne({ 
    _id: req.params.id, 
    user: req.user._id 
  });
  
  if (worker) {
    worker.name = req.body.name || worker.name;
    worker.skill = req.body.skill || worker.skill;
    worker.hourlyWage = req.body.hourlyWage || worker.hourlyWage;
    worker.isAvailable = req.body.isAvailable !== undefined ? req.body.isAvailable : worker.isAvailable;
    worker.assignedOrder = req.body.assignedOrder || worker.assignedOrder;
    
    const updatedWorker = await worker.save();
    res.json(updatedWorker);
  } else {
    res.status(404);
    throw new Error('Worker not found');
  }
});

// @desc    Delete worker (verify ownership)
// @route   DELETE /api/workers/:id
const deleteWorker = asyncHandler(async (req, res) => {
  const worker = await Worker.findOne({ 
    _id: req.params.id, 
    user: req.user._id 
  });
  
  if (worker) {
    await worker.deleteOne();
    res.json({ message: 'Worker removed' });
  } else {
    res.status(404);
    throw new Error('Worker not found');
  }
});

export { getWorkers, getWorkerById, createWorker, updateWorker, deleteWorker };