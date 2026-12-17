const KEY = 'ojt_tracker_state_v2';

export const DEFAULT_STATE = {
  settings: {
    userName: 'Angelica',
    targetHours: 500,
    hoursPerDay: 8,
    weeklyAllowance: 2000,
    dailyLimit: 177,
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
  const workingDaysLeft = Math.ceil(hoursLeft / (settings.hoursPerDay || 8));
  const totalSpent = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);
  const allowanceLeft = Math.max(0, (settings.weeklyAllowance || 2000) - totalSpent);

  return {
    settings,
    completedHours: Number(completedHours.toFixed(2)),
    hoursLeft: Number(hoursLeft.toFixed(2)),
    workingDaysLeft,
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
