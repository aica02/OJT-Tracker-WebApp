const mongoose = require('mongoose');

const journalSchema = new mongoose.Schema({
  date: { type: String, required: true }, // YYYY-MM-DD
  weekLabel: { type: String, default: 'Week 1 report' },
  activities: { type: String, required: true },
  learnings: { type: String, default: '' },
  photoUrl: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Journal', journalSchema);
