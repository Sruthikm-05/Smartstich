import mongoose from 'mongoose';

const orderSchema = mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  orderNumber: { type: String, required: true },
  customerName: { type: String, required: true },
  items: [{
    description: String,
    quantity: Number,
    rate: Number,
  }],
  totalAmount: { type: Number },
  status: { 
    type: String, 
    enum: ['pending', 'in-production', 'completed', 'delivered'], 
    default: 'pending' 
  },
  deadline: Date,
  assignedWorkers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Worker' }],
  estimatedTime: Number,
  actualTime: Number,
}, { timestamps: true });

// Make orderNumber unique per user, not globally
orderSchema.index({ user: 1, orderNumber: 1 }, { unique: true });

// Auto-calculate totalAmount before saving
orderSchema.pre('save', function (next) {
  if (this.items && this.items.length) {
    this.totalAmount = this.items.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
  }
  next();
});

const Order = mongoose.model('Order', orderSchema);
export default Order;