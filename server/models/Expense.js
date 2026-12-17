const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  amount: { type: Number, required: true },
  category: {
    type: String,
    enum: ['Food', 'Fare', 'Bedspace', 'Supplies', 'Load', 'Other'],
    required: true
  },
  note: { type: String, default: '' },
  date: { type: String, required: true } // YYYY-MM-DD
}, { timestamps: true });

module.exports = mongoose.model('Expense', expenseSchema);
