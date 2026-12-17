const mongoose = require('mongoose');

const settingsSchema = new mongoose.Schema({
  userName: { type: String, default: 'Angelica' },
  targetHours: { type: Number, default: 500 },
  hoursPerDay: { type: Number, default: 8 },
  weeklyAllowance: { type: Number, default: 2000 },
  dailyLimit: { type: Number, default: 177 },
  holidays: [{ type: String, default: [] }],
  darkMode: { type: Boolean, default: false },
  warnings: {
    at50: { type: Boolean, default: true },
    at80: { type: Boolean, default: true },
    at100: { type: Boolean, default: true }
  },
  reminders: {
    clockIn: { enabled: { type: Boolean, default: true }, time: { type: String, default: '07:45' }, label: { type: String, default: 'Mon to Fri, 7:45 AM' } },
    clockOut: { enabled: { type: Boolean, default: true }, time: { type: String, default: '17:00' }, label: { type: String, default: 'Mon to Fri, 5:00 PM' } },
    forgotLog: { enabled: { type: Boolean, default: true }, time: { type: String, default: '18:30' }, label: { type: String, default: '6:30 PM if no clock-out yet' } },
    journal: { enabled: { type: Boolean, default: true }, time: { type: String, default: '20:00' }, label: { type: String, default: 'Every day, 8:00 PM' } }
  }
}, { timestamps: true });

module.exports = mongoose.model('Settings', settingsSchema);
