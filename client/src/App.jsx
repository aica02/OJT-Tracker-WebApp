import React, { useEffect, useMemo, useState } from 'react';
import { api } from './services/api';
import { loadLocalState, saveLocalState, computeDashboard } from './services/storage';
import BottomNav from './components/BottomNav';
import Home from './pages/Home';
import Hours from './pages/Hours';
import Journal from './pages/Journal';
import Money from './pages/Money';
import AddExpense from './pages/AddExpense';
import More from './pages/More';
import SpendingSummary from './pages/SpendingSummary';
import BudgetSetup from './pages/BudgetSetup';
import Attendance from './pages/Attendance';
import Reminders from './pages/Reminders';
import ExportDTR from './pages/ExportDTR';
import MonthlySummary from './pages/MonthlySummary';

export default function App() {
  const [tab, setTab] = useState('home');
  const [state, setState] = useState(() => loadLocalState());
  const [online, setOnline] = useState(false);
  const [connecting, setConnecting] = useState(false);
  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2500);
  };

  const commitState = (updater) => {
    setState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveLocalState(next);
      return next;
    });
  };

  const syncFromServer = async (manual = false) => {
    setConnecting(true);
    try {
      const [settingsRes, logsRes, expensesRes, journalsRes] = await Promise.allSettled([
        api.getSettings(),
        api.getTimeLogs(),
        api.getExpenses(),
        api.getJournals()
      ]);

      const anySucceeded = [settingsRes, logsRes, expensesRes, journalsRes].some(
        (r) => r.status === 'fulfilled'
      );

      if (!anySucceeded) {
        setOnline(false);
        if (manual) showToast('Offline — using local data');
        return;
      }

      commitState((prev) => {
        const nextLogs = logsRes.status === 'fulfilled' ? logsRes.value : prev.logs;
        const serverActive = nextLogs.find((l) => l.status === 'on-duty') || null;
        return {
          settings: settingsRes.status === 'fulfilled' && settingsRes.value ? settingsRes.value : prev.settings,
          logs: nextLogs,
          expenses: expensesRes.status === 'fulfilled' ? expensesRes.value : prev.expenses,
          journals: journalsRes.status === 'fulfilled' ? journalsRes.value : prev.journals,
          activeShift: serverActive || prev.activeShift
        };
      });

      setOnline(true);
      if (manual) {
        const failedCount = [settingsRes, logsRes, expensesRes, journalsRes].filter(
          (r) => r.status === 'rejected'
        ).length;
        showToast(failedCount > 0 ? `Synced (${failedCount} endpoint still loading)` : 'Synced with backend!');
      }
    } catch (err) {
      console.error('Sync failed:', err);
      setOnline(false);
      if (manual) showToast('Offline — using local data');
    } finally {
      setConnecting(false);
    }
  };

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.settings?.darkMode ? 'dark' : 'light');
  }, [state.settings?.darkMode]);

  useEffect(() => {
    syncFromServer();
    const handleOnline = () => syncFromServer();
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, []);

  const dashboard = useMemo(() => computeDashboard(state), [state]);

  const handleClockToggle = async () => {
    const nowIso = new Date().toISOString();
    const today = nowIso.split('T')[0];

    if (state.activeShift) {
      const start = new Date(state.activeShift.clockIn);
      const diffHours = Math.max(0.01, Number(((new Date(nowIso) - start) / (1000 * 60 * 60)).toFixed(2)));
      const completed = {
        ...state.activeShift,
        clockOut: nowIso,
        hours: diffHours,
        status: 'completed'
      };
      commitState((prev) => ({
        ...prev,
        activeShift: null,
        logs: [completed, ...prev.logs.filter((l) => l._id !== prev.activeShift?._id)]
      }));
      showToast(`Clocked out! +${diffHours} hrs`);
      try {
        await api.clockOut({ clockOut: nowIso });
        syncFromServer();
      } catch {}
    } else {
      const newShift = {
        _id: `local-${Date.now()}`,
        date: today,
        clockIn: nowIso,
        clockOut: '',
        hours: 0,
        status: 'on-duty',
        note: 'Active shift'
      };
      commitState((prev) => ({ ...prev, activeShift: newShift }));
      showToast('Clocked in! Timer runs even offline.');
      try {
        await api.clockIn({ date: today, clockIn: nowIso });
        syncFromServer();
      } catch {}
    }
  };

  const handleAddPastLog = async (payload) => {
    const localLog = { _id: `local-${Date.now()}`, ...payload };
    commitState((prev) => ({ ...prev, logs: [localLog, ...prev.logs].sort((a, b) => b.date.localeCompare(a.date)) }));
    showToast('Past log saved!');
    try {
      await api.addTimeLog(payload);
      syncFromServer();
    } catch {}
  };

  const handleDeleteLog = async (id) => {
    commitState((prev) => ({ ...prev, logs: prev.logs.filter((l) => l._id !== id) }));
    showToast('Log removed');
    if (!String(id).startsWith('local-')) {
      try { await api.deleteTimeLog(id); } catch {}
    }
  };

  const handleAddExpense = async (payload) => {
    const localExp = { _id: `local-${Date.now()}`, ...payload };
    commitState((prev) => ({ ...prev, expenses: [localExp, ...prev.expenses] }));
    showToast('Expense added!');
    try {
      await api.addExpense(payload);
      syncFromServer();
    } catch {}
  };

  const handleUpdateExpense = async (id, payload) => {
    commitState((prev) => ({
      ...prev,
      expenses: prev.expenses.map((e) => (e._id === id ? { ...e, ...payload } : e))
    }));
    showToast('Expense updated!');
    if (!String(id).startsWith('local-')) {
      try {
        await api.updateExpense(id, payload);
        syncFromServer();
      } catch {}
    }
  };

  const handleDeleteExpense = async (id) => {
    commitState((prev) => ({ ...prev, expenses: prev.expenses.filter((e) => e._id !== id) }));
    showToast('Expense deleted');
    if (!String(id).startsWith('local-')) {
      try { await api.deleteExpense(id); } catch {}
    }
  };

  const handleAddJournal = async (payload) => {
    const localJ = { _id: `local-${Date.now()}`, ...payload, hasPhoto: Boolean(payload.photoUrl) };
    commitState((prev) => ({ ...prev, journals: [localJ, ...prev.journals] }));
    showToast('Journal entry saved!');
    try {
      await api.addJournal(payload);
      syncFromServer();
    } catch {}
  };

  const handleDeleteJournal = async (id) => {
    commitState((prev) => ({ ...prev, journals: prev.journals.filter((j) => j._id !== id) }));
    showToast('Entry removed');
    if (!String(id).startsWith('local-')) {
      try { await api.deleteJournal(id); } catch {}
    }
  };

  const handleSaveSettings = async (patch) => {
    commitState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
    showToast('Settings saved!');
    try {
      await api.updateSettings(patch);
    } catch {}
  };

  const handleToggleDark = () => {
    handleSaveSettings({ darkMode: !state.settings?.darkMode });
  };

  return (
    <>
      {toast && <div className="toast">{toast}</div>}
      <main className="app-content">
        {tab === 'home' && (
          <Home
            data={dashboard}
            online={online}
            connecting={connecting}
            onRefresh={() => syncFromServer(true)}
            onNavigate={setTab}
            onClockToggle={handleClockToggle}
          />
        )}
        {tab === 'hours' && (
          <Hours
            data={dashboard}
            logs={state.logs}
            onClockToggle={handleClockToggle}
            onAddPastLog={handleAddPastLog}
            onDeleteLog={handleDeleteLog}
          />
        )}
        {tab === 'journal' && (
          <Journal
            journals={state.journals}
            userName={state.settings?.userName}
            onAddJournal={handleAddJournal}
            onDeleteJournal={handleDeleteJournal}
          />
        )}
        {tab === 'money' && (
          <Money
            data={dashboard}
            expenses={state.expenses}
            onNavigate={setTab}
            onUpdateExpense={handleUpdateExpense}
            onDeleteExpense={handleDeleteExpense}
          />
        )}
        {tab === 'add-expense' && <AddExpense onBack={() => setTab('money')} onAddExpense={handleAddExpense} />}
        {tab === 'more' && <More data={dashboard} onNavigate={setTab} onToggleDark={handleToggleDark} />}
        {tab === 'spending' && <SpendingSummary data={dashboard} expenses={state.expenses} onBack={() => setTab('more')} />}
        {tab === 'budget-setup' && <BudgetSetup data={dashboard} onSaveSettings={handleSaveSettings} onBack={() => setTab('more')} />}
        {tab === 'attendance' && <Attendance data={dashboard} logs={state.logs} onBack={() => setTab('more')} />}
        {tab === 'reminders' && <Reminders data={dashboard} onSaveSettings={handleSaveSettings} onBack={() => setTab('more')} />}
        {tab === 'export-dtr' && <ExportDTR logs={state.logs} onBack={() => setTab('more')} />}
        {tab === 'monthly' && <MonthlySummary data={dashboard} onBack={() => setTab('more')} />}
      </main>
      <BottomNav activeTab={tab} onChange={setTab} />
    </>
  );
}