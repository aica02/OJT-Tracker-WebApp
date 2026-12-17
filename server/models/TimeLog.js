const mongoose = require('mongoose');

const timeLogSchema = new mongoose.Schema({
  date: { type: String, required: true }, // YYYY-MM-DD
  clockIn: { type: String, default: '' }, // ISO string
  clockOut: { type: String, default: '' }, // ISO string
  hours: { type: Number, default: 0 },
  status: {
    type: String,
    enum: ['on-duty', 'completed', 'late', 'absent', 'make-up'],
    default: 'completed'
  },
  minutesLate: { type: Number, default: 0 },
  note: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('TimeLog', timeLogSchema);
