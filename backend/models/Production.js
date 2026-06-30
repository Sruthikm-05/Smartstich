import mongoose from 'mongoose';

const productionSchema = mongoose.Schema({
  order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
  stage: { type: String, enum: ['cutting', 'sewing', 'finishing', 'packing'], required: true },
  worker: { type: mongoose.Schema.Types.ObjectId, ref: 'Worker' },
  startTime: Date,
  endTime: Date,
  status: { type: String, enum: ['pending', 'in-progress', 'completed'], default: 'pending' },
  notes: String,
}, { timestamps: true });

const Production = mongoose.model('Production', productionSchema);
export default Production;