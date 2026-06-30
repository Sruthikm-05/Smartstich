// Simple allocator – assign first available worker with matching skill
import Worker from '../models/Worker.js';

export const allocateWorker = async (skill) => {
  const worker = await Worker.findOne({ skill, isAvailable: true });
  return worker;
};