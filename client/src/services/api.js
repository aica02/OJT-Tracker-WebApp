const RAW_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:5000').replace(/\/+$/, '');
const API_BASE = RAW_BASE.endsWith('/api') ? RAW_BASE : `${RAW_BASE}/api`;

async function request(path, options = {}, timeoutMs = 15000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
      signal: controller.signal,
      ...options
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Request failed' }));
      throw new Error(err.error || 'Request failed');
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

export const api = {
  getSettings: () => request('/settings'),
  updateSettings: (data) => request('/settings', { method: 'PUT', body: JSON.stringify(data) }),

  getTimeLogs: () => request('/timelogs'),
  clockIn: (payload) => request('/timelogs/clock-in', { method: 'POST', body: JSON.stringify(payload) }),
  clockOut: (payload) => request('/timelogs/clock-out', { method: 'POST', body: JSON.stringify(payload) }),
  addTimeLog: (data) => request('/timelogs', { method: 'POST', body: JSON.stringify(data) }),
  deleteTimeLog: (id) => request(`/timelogs/${id}`, { method: 'DELETE' }),

  getExpenses: () => request('/expenses'),
  addExpense: (data) => request('/expenses', { method: 'POST', body: JSON.stringify(data) }),
  updateExpense: (id, data) => request(`/expenses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteExpense: (id) => request(`/expenses/${id}`, { method: 'DELETE' }),

  getJournals: () => request('/journals', {}, 20000),
  getJournalPhoto: (id) => request(`/journals/${id}/photo`, {}, 25000),
  addJournal: (data) => request('/journals', { method: 'POST', body: JSON.stringify(data) }),
  deleteJournal: (id) => request(`/journals/${id}`, { method: 'DELETE' })
};