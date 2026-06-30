import mongoose from 'mongoose';

const workerSchema = mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  name: { type: String, required: true },
  skill: { type: String, enum: ['cutter', 'tailor', 'finisher'], required: true },
  hourlyWage: { type: Number, required: true },
  isAvailable: { type: Boolean, default: true },
  assignedOrder: { type: mongoose.Schema.Types.ObjectId, ref: 'Order' },
}, { timestamps: true });

// Ensure worker names are unique per user
workerSchema.index({ user: 1, name: 1 }, { unique: true });

const Worker = mongoose.model('Worker', workerSchema);
export default Worker;