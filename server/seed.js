require('dotenv').config();
const mongoose = require('mongoose');
const Settings = require('./models/Settings');
const TimeLog = require('./models/TimeLog');
const Expense = require('./models/Expense');
const Journal = require('./models/Journal');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/ojt_tracker');
  console.log('Connected to MongoDB. Seeding sample data...');

  await Settings.deleteMany({});
  await TimeLog.deleteMany({});
  await Expense.deleteMany({});
  await Journal.deleteMany({});

  await Settings.create({
    userName: 'Angelica',
    targetHours: 500,
    hoursPerDay: 8,
    weeklyAllowance: 2000,
    dailyLimit: 177,
    darkMode: false
  });

  await TimeLog.insertMany([
    { date: '2026-12-15', clockIn: '2026-12-15T08:00:00', clockOut: '2026-12-15T17:00:00', hours: 8, status: 'completed', note: 'Regular shift' },
    { date: '2026-12-16', clockIn: '2026-12-16T08:05:00', clockOut: '2026-12-16T16:30:00', hours: 7.5, status: 'completed', note: 'Inventory sheet' },
    { date: '2026-12-17', clockIn: '2026-12-17T08:00:00', clockOut: '2026-12-17T17:15:00', hours: 8.25, status: 'completed', note: 'Workstation setup' },
    { date: '2026-12-12', clockIn: '2026-12-12T08:25:00', clockOut: '2026-12-12T17:00:00', hours: 7.5, status: 'late', minutesLate: 25, note: 'Traffic along commute' },
    { date: '2026-12-06', clockIn: '2026-12-06T09:00:00', clockOut: '2026-12-06T13:00:00', hours: 4, status: 'make-up', note: 'Saturday make-up' },
    { date: '2026-12-03', clockIn: '', clockOut: '', hours: 0, status: 'absent', note: 'Excused absence' },
    { date: '2026-11-28', clockIn: '2026-11-28T08:00:00', clockOut: '2026-11-28T17:00:00', hours: 176.75, status: 'completed', note: 'Prior accumulated OJT hours' }
  ]);

  await Expense.insertMany([
    { amount: 85, category: 'Food', note: 'Lunch near campus', date: '2026-12-16' },
    { amount: 255, category: 'Food', note: 'Weekly meals', date: '2026-12-15' },
    { amount: 56, category: 'Fare', note: 'Jeep and train fare', date: '2026-12-16' },
    { amount: 164, category: 'Fare', note: 'Commute pass', date: '2026-12-14' },
    { amount: 120, category: 'Bedspace', note: 'Bedspace share', date: '2026-12-14' },
    { amount: 80, category: 'Supplies', note: 'Notebook and pen', date: '2026-12-15' }
  ]);

  await Journal.insertMany([
    {
      date: '2026-12-16',
      weekLabel: 'Week 6 report',
      activities: 'Updated the inventory sheet and helped set up two workstations.',
      learnings: 'How the office tags and tracks equipment.'
    }
  ]);

  console.log('Seed completed!');
  process.exit(0);
}

seed().catch(err => {
  console.error(err);
  process.exit(1);
});
