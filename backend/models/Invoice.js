import mongoose from 'mongoose';

const invoiceSchema = mongoose.Schema({
  invoiceNumber: { type: String, required: true, unique: true },
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  customerName: String,
  amount: Number,
  gst: Number,
  total: Number,
  status: { type: String, enum: ['paid', 'unpaid', 'partial'], default: 'unpaid' },
  dueDate: Date,
  paidAmount: { type: Number, default: 0 },
}, { timestamps: true });

const Invoice = mongoose.model('Invoice', invoiceSchema);
export default Invoice;