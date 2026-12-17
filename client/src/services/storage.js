const KEY = 'ojt_tracker_state_v2';

// Default non-working holidays (YYYY-MM-DD). Add or remove dates here to match
// your OJT calendar, e.g. Christmas so it isn't counted as a work/school day.
const DEFAULT_HOLIDAYS = ['2026-12-25', '2027-01-01'];

export const DEFAULT_STATE = {
  settings: {
    userName: 'Angelica',
    targetHours: 500,
    hoursPerDay: 8,
    weeklyAllowance: 2000,
    dailyLimit: 177,
    holidays: [...DEFAULT_HOLIDAYS],
    darkMode: false,
    warnings: { at50: true, at80: true, at100: true },
    reminders: {
      clockIn: { enabled: true, label: 'Mon to Fri, 7:45 AM' },
      clockOut: { enabled: true, label: 'Mon to Fri, 5:00 PM' },
      forgotLog: { enabled: true, label: '6:30 PM if no clock-out yet' },
      journal: { enabled: true, label: 'Every day, 8:00 PM' }
    }
  },
  activeShift: null, // { _id, date, clockIn, status: 'on-duty' }
  logs: [],
  expenses: [],
  journals: []
};

// ── Working-day helpers ──────────────────────────────────────────────
// A "working day" is Monday–Friday that is not a listed holiday.
export function isWeekend(date) {
  const day = date.getDay();
  return day === 0 || day === 6;
}

export function isHoliday(date, holidays = []) {
  const iso = date.toISOString().split('T')[0];
  return holidays.includes(iso);
}

export function isWorkingDay(date, holidays = []) {
  return !isWeekend(date) && !isHoliday(date, holidays);
}

export function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

// How many calendar days from `start` are needed to accumulate `needed` working days.
// Returns the calendar date on which the `needed`-th working day falls (null if needed <= 0).
export function finishDateForWorkingDays(start, needed, holidays = []) {
  if (needed <= 0) return null;
  let cursor = new Date(start);
  cursor.setHours(0, 0, 0, 0);
  let counted = 0;
  // Safety cap so we never loop forever on bad input.
  for (let i = 0; i < 366; i += 1) {
    if (isWorkingDay(cursor, holidays)) {
      counted += 1;
      if (counted === needed) return new Date(cursor);
    }
    cursor = addDays(cursor, 1);
  }
  return null;
}

export function loadLocalState() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_STATE,
      ...parsed,
      settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) }
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export function saveLocalState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

export function computeDashboard(state) {
  const settings = state.settings || DEFAULT_STATE.settings;
  const logs = state.logs || [];
  const expenses = state.expenses || [];
  const journals = state.journals || [];

  const completedHours = logs
    .filter(l => l.status !== 'absent' && l.status !== 'on-duty')
    .reduce((sum, l) => sum + (Number(l.hours) || 0), 0);

  const hoursLeft = Math.max(0, (settings.targetHours || 500) - completedHours);
  const hoursPerDay = settings.hoursPerDay || 8;
  const holidays = settings.holidays || [];

  // Working days left = days you actually render (Mon–Fri, holidays excluded).
  const needed = hoursLeft > 0 ? Math.ceil(hoursLeft / hoursPerDay) : 0;
  const workingDaysLeft = needed;
  const estimatedFinish = finishDateForWorkingDays(new Date(), needed, holidays);

  const totalSpent = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const allowanceLeft = Math.max(0, (settings.weeklyAllowance || 2000) - totalSpent);

  return {
    settings,
    completedHours: Number(completedHours.toFixed(2)),
    hoursLeft: Number(hoursLeft.toFixed(2)),
    workingDaysLeft,
    estimatedFinishDate: estimatedFinish ? estimatedFinish.toISOString().split('T')[0] : null,
    activeShift: state.activeShift || logs.find(l => l.status === 'on-duty') || null,
    totalSpent: Number(totalSpent.toFixed(2)),
    allowanceLeft: Number(allowanceLeft.toFixed(2)),
    daysRendered: logs.filter(l => l.status !== 'absent' && l.hours > 0).length,
    journalCount: journals.length,
    lateCount: logs.filter(l => l.status === 'late').length,
    absentCount: logs.filter(l => l.status === 'absent').length,
    makeupHours: logs.filter(l => l.status === 'make-up').reduce((sum, l) => sum + (Number(l.hours) || 0), 0)
  };
}
