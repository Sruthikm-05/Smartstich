import asyncHandler from 'express-async-handler';
import Invoice from '../models/Invoice.js';
import Order from '../models/Order.js';
import { generateInvoiceNumber, calculateGST } from '../utils/invoiceGenerator.js';

// @desc    Get all invoices
// @route   GET /api/billing
const getInvoices = asyncHandler(async (req, res) => {
  const invoices = await Invoice.find({}).populate('order', 'orderNumber customerName');
  res.json(invoices);
});

// @desc    Get invoice by ID
// @route   GET /api/billing/:id
const getInvoiceById = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id).populate('order');
  if (invoice) {
    res.json(invoice);
  } else {
    res.status(404);
    throw new Error('Invoice not found');
  }
});

// @desc    Create invoice from order
// @route   POST /api/billing
const createInvoice = asyncHandler(async (req, res) => {
  const { orderId, dueDate } = req.body;
  const order = await Order.findById(orderId);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  const gstRate = 18; // or get from settings
  const gst = calculateGST(order.totalAmount, gstRate);
  const total = order.totalAmount + gst;

  const invoice = new Invoice({
    invoiceNumber: await generateInvoiceNumber(),
    order: orderId,
    customerName: order.customerName,
    amount: order.totalAmount,
    gst,
    total,
    dueDate,
  });

  const created = await invoice.save();
  res.status(201).json(created);
});

// @desc    Update invoice (payment)
// @route   PUT /api/billing/:id
const updateInvoice = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id);
  if (invoice) {
    invoice.status = req.body.status || invoice.status;
    invoice.paidAmount = req.body.paidAmount !== undefined ? req.body.paidAmount : invoice.paidAmount;
    if (invoice.paidAmount >= invoice.total) {
      invoice.status = 'paid';
    } else if (invoice.paidAmount > 0) {
      invoice.status = 'partial';
    }
    const updated = await invoice.save();
    res.json(updated);
  } else {
    res.status(404);
    throw new Error('Invoice not found');
  }
});

// @desc    Delete invoice
// @route   DELETE /api/billing/:id
const deleteInvoice = asyncHandler(async (req, res) => {
  const invoice = await Invoice.findById(req.params.id);
  if (invoice) {
    await invoice.deleteOne();
    res.json({ message: 'Invoice removed' });
  } else {
    res.status(404);
    throw new Error('Invoice not found');
  }
});

export { getInvoices, getInvoiceById, createInvoice, updateInvoice, deleteInvoice };