import mongoose from 'mongoose';

const inventorySchema = mongoose.Schema({
  user: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  name: { type: String, required: true },
  category: { type: String, enum: ['fabric', 'thread', 'button', 'zipper', 'other'], required: true },
  quantity: { type: Number, required: true, default: 0 },
  unit: { type: String, enum: ['meter', 'kg', 'piece', 'roll'], required: true },
  reorderLevel: { type: Number, default: 10 },
  pricePerUnit: Number,
}, { timestamps: true });

// Ensure item names are unique per user
inventorySchema.index({ user: 1, name: 1 }, { unique: true });

const Inventory = mongoose.model('Inventory', inventorySchema);
export default Inventory;