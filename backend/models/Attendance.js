import mongoose from 'mongoose';

const attendanceSchema = mongoose.Schema({
  worker: { type: mongoose.Schema.Types.ObjectId, ref: 'Worker', required: true },
  date: { type: Date, required: true },
  status: { type: String, enum: ['present', 'absent', 'half-day'], required: true },
  hoursWorked: Number, // if half-day or present
  overtime: Number,
}, { timestamps: true });

// Ensure one attendance record per worker per day
attendanceSchema.index({ worker: 1, date: 1 }, { unique: true });

const Attendance = mongoose.model('Attendance', attendanceSchema);
export default Attendance;