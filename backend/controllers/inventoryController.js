import asyncHandler from 'express-async-handler';
import Inventory from '../models/Inventory.js';

// @desc    Get all inventory items
// @route   GET /api/inventory
const getInventory = asyncHandler(async (req, res) => {
  const items = await Inventory.find({});
  res.json(items);
});

// @desc    Get single inventory item
// @route   GET /api/inventory/:id
const getInventoryItem = asyncHandler(async (req, res) => {
  const item = await Inventory.findById(req.params.id);
  if (item) {
    res.json(item);
  } else {
    res.status(404);
    throw new Error('Item not found');
  }
});

// @desc    Create inventory item
// @route   POST /api/inventory
const createInventoryItem = asyncHandler(async (req, res) => {
  const { name, category, quantity, unit, reorderLevel, pricePerUnit } = req.body;
  const item = new Inventory({ name, category, quantity, unit, reorderLevel, pricePerUnit });
  const created = await item.save();
  res.status(201).json(created);
});

// @desc    Update inventory item
// @route   PUT /api/inventory/:id
const updateInventoryItem = asyncHandler(async (req, res) => {
  const item = await Inventory.findById(req.params.id);
  if (item) {
    item.name = req.body.name || item.name;
    item.category = req.body.category || item.category;
    item.quantity = req.body.quantity !== undefined ? req.body.quantity : item.quantity;
    item.unit = req.body.unit || item.unit;
    item.reorderLevel = req.body.reorderLevel !== undefined ? req.body.reorderLevel : item.reorderLevel;
    item.pricePerUnit = req.body.pricePerUnit !== undefined ? req.body.pricePerUnit : item.pricePerUnit;
    const updated = await item.save();
    res.json(updated);
  } else {
    res.status(404);
    throw new Error('Item not found');
  }
});

// @desc    Delete inventory item
// @route   DELETE /api/inventory/:id
const deleteInventoryItem = asyncHandler(async (req, res) => {
  const item = await Inventory.findById(req.params.id);
  if (item) {
    await item.deleteOne();
    res.json({ message: 'Item removed' });
  } else {
    res.status(404);
    throw new Error('Item not found');
  }
});

export { getInventory, getInventoryItem, createInventoryItem, updateInventoryItem, deleteInventoryItem };