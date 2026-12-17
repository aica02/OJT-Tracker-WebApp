const express = require('express');
const router = express.Router();
const Settings = require('../models/Settings');
const TimeLog = require('../models/TimeLog');
const Expense = require('../models/Expense');
const Journal = require('../models/Journal');

async function getOrCreateSettings() {
  let settings = await Settings.findOne();
  if (!settings) {
    settings = await Settings.create({});
  }
  return settings;
}

// ── SETTINGS ───────────────────────────────────────────────
router.get('/settings', async (req, res) => {
  try {
    const settings = await getOrCreateSettings();
    res.json(settings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/settings', async (req, res) => {
  try {
    const settings = await getOrCreateSettings();
    Object.assign(settings, req.body);
    await settings.save();
    res.json(settings);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── DASHBOARD SUMMARY ──────────────────────────────────────
router.get('/dashboard', async (req, res) => {
  try {
    const settings = await getOrCreateSettings();
    const logs = await TimeLog.find().sort({ date: -1, createdAt: -1 });
    const expenses = await Expense.find().sort({ date: -1, createdAt: -1 });
    const journalCount = await Journal.countDocuments();

    const completedHours = logs
      .filter(l => l.status !== 'absent' && l.status !== 'on-duty')
      .reduce((sum, l) => sum + (Number(l.hours) || 0), 0);

    const hoursLeft = Math.max(0, settings.targetHours - completedHours);
    const hoursPerDay = settings.hoursPerDay || 8;
    const holidays = settings.holidays || [];

    // Working days left = Mon–Fri days actually rendered (weekends + holidays excluded).
    const isWeekend = (d) => { const day = d.getDay(); return day === 0 || day === 6; };
    const isHoliday = (d) => holidays.includes(d.toISOString().split('T')[0]);
    const isWorkingDay = (d) => !isWeekend(d) && !isHoliday(d);
    const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

    const needed = hoursLeft > 0 ? Math.ceil(hoursLeft / hoursPerDay) : 0;
    const workingDaysLeft = needed;
    let estimatedFinishDate = null;
    if (needed > 0) {
      let cursor = new Date();
      cursor.setHours(0, 0, 0, 0);
      let counted = 0;
      for (let i = 0; i < 366; i += 1) {
        if (isWorkingDay(cursor)) {
          counted += 1;
          if (counted === needed) { estimatedFinishDate = cursor.toISOString().split('T')[0]; break; }
        }
        cursor = addDays(cursor, 1);
      }
    }

    const activeShift = logs.find(l => l.status === 'on-duty') || null;
    const totalSpent = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
    const allowanceLeft = Math.max(0, settings.weeklyAllowance - totalSpent);

    const lateCount = logs.filter(l => l.status === 'late').length;
    const absentCount = logs.filter(l => l.status === 'absent').length;
    const makeupHours = logs
      .filter(l => l.status === 'make-up')
      .reduce((sum, l) => sum + (Number(l.hours) || 0), 0);

    res.json({
      settings,
      completedHours: Number(completedHours.toFixed(2)),
      hoursLeft: Number(hoursLeft.toFixed(2)),
      workingDaysLeft,
      estimatedFinishDate,
      activeShift,
      totalSpent: Number(totalSpent.toFixed(2)),
      allowanceLeft: Number(allowanceLeft.toFixed(2)),
      daysRendered: logs.filter(l => l.status !== 'absent' && l.hours > 0).length,
      journalCount,
      lateCount,
      absentCount,
      makeupHours
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── TIME LOGS ──────────────────────────────────────────────
router.get('/timelogs', async (req, res) => {
  try {
    const logs = await TimeLog.find().sort({ date: -1, createdAt: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/timelogs/clock-in', async (req, res) => {
  try {
    const existing = await TimeLog.findOne({ status: 'on-duty' });
    if (existing) return res.json(existing);
    const startIso = req.body.clockIn || new Date().toISOString();
    const date = req.body.date || startIso.split('T')[0];
    const log = await TimeLog.create({
      date,
      clockIn: startIso,
      status: 'on-duty',
      hours: 0,
      note: req.body.note || ''
    });
    res.status(201).json(log);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/timelogs/clock-out', async (req, res) => {
  try {
    const active = await TimeLog.findOne({ status: 'on-duty' });
    if (!active) return res.status(404).json({ error: 'No active shift found' });
    const endIso = req.body.clockOut || new Date().toISOString();
    const start = new Date(active.clockIn);
    const end = new Date(endIso);
    const diffHours = Math.max(0.01, (end - start) / (1000 * 60 * 60));
    active.clockOut = endIso;
    active.hours = Number(diffHours.toFixed(2));
    active.status = 'completed';
    await active.save();
    res.json(active);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/timelogs', async (req, res) => {
  try {
    const log = await TimeLog.create(req.body);
    res.status(201).json(log);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/timelogs/:id', async (req, res) => {
  try {
    const log = await TimeLog.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(log);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/timelogs/:id', async (req, res) => {
  try {
    await TimeLog.findByIdAndDelete(req.params.id);
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── EXPENSES ───────────────────────────────────────────────
router.get('/expenses', async (req, res) => {
  try {
    const expenses = await Expense.find().sort({ date: -1, createdAt: -1 });
    res.json(expenses);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/expenses', async (req, res) => {
  try {
    const expense = await Expense.create(req.body);
    res.status(201).json(expense);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/expenses/:id', async (req, res) => {
  try {
    const expense = await Expense.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!expense) return res.status(404).json({ error: 'Expense not found' });
    res.json(expense);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/expenses/:id', async (req, res) => {
  try {
    await Expense.findByIdAndDelete(req.params.id);
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ── JOURNALS (ULTRA-FAST PROJECTION) ───────────────────────
router.get('/journals', async (req, res) => {
  try {
    // .select('-photoUrl') tells MongoDB NOT to send heavy base64 strings over the wire
    // Running both lightweight queries in parallel avoids loading any image bytes
    const [journals, withPhotoIds] = await Promise.all([
      Journal.find()
        .select('-photoUrl')
        .sort({ date: -1, createdAt: -1 })
        .lean(),
      Journal.find({
        photoUrl: { $exists: true, $nin: ['', null] }
      }).distinct('_id')
    ]);

    const photoSet = new Set(withPhotoIds.map(String));
    const result = journals.map((j) => ({
      ...j,
      hasPhoto: photoSet.has(String(j._id))
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/journals/:id/photo', async (req, res) => {
  try {
    const journal = await Journal.findById(req.params.id).select('photoUrl').lean();
    if (!journal) return res.status(404).json({ error: 'Journal not found' });
    res.json({ photoUrl: journal.photoUrl || '' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/journals', async (req, res) => {
  try {
    const journal = await Journal.create(req.body);
    const { photoUrl, ...rest } = journal.toObject();
    res.status(201).json({
      ...rest,
      hasPhoto: Boolean(photoUrl)
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/journals/:id', async (req, res) => {
  try {
    await Journal.findByIdAndDelete(req.params.id);
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;