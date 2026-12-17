import React, { useEffect, useState } from 'react';
import { Clock, Plus, Trash2, X } from 'lucide-react';

function formatElapsed(startIso) {
  if (!startIso) return '00:00:00';
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(startIso).getTime()) / 1000));
  const h = String(Math.floor(diffSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((diffSec % 3600) / 60)).padStart(2, '0');
  const s = String(diffSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export default function Hours({ data, logs, onClockToggle, onAddPastLog, onDeleteLog }) {
  const settings = data?.settings || { targetHours: 500, hoursPerDay: 8 };
  const completed = data?.completedHours ?? 0;
  const pct = Math.min(100, Math.round((completed / settings.targetHours) * 100));

  const [elapsed, setElapsed] = useState(formatElapsed(data?.activeShift?.clockIn));
  const [burst, setBurst] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    hours: '8',
    status: 'completed',
    note: ''
  });

  useEffect(() => {
    if (!data?.activeShift?.clockIn) return;
    setElapsed(formatElapsed(data.activeShift.clockIn));
    const id = setInterval(() => {
      setElapsed(formatElapsed(data.activeShift.clockIn));
    }, 1000);
    return () => clearInterval(id);
  }, [data?.activeShift?.clockIn]);

  const handleClockClick = () => {
    setBurst(true);
    setTimeout(() => setBurst(false), 450);
    onClockToggle();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onAddPastLog({
      date: form.date,
      hours: Number(form.hours) || 0,
      status: form.status,
      note: form.note
    });
    setShowModal(false);
    setForm({ ...form, note: '' });
  };

  const confirmDelete = (log) => {
    if (window.confirm(`Delete the time log for ${log.date} (${log.hours} hrs)?`)) {
      onDeleteLog(log._id);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Hours tracker</h1>
          <p className="page-subtitle">Running total and logs</p>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={() => setShowModal(true)}>
          <Plus size={16} /> Past log
        </button>
      </div>

      <div className="card card-lavender">
        <p className="stat-label">{data?.activeShift ? 'Currently on duty' : 'Total rendered'}</p>
        <div className="big-stat">{completed} <span style={{ fontSize: 18, fontWeight: 600 }}>/ {settings.targetHours} hrs</span></div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
        {data?.activeShift && (
          <div style={{ margin: '10px 0 12px', textAlign: 'center' }}>
            <span className="timer-badge">{elapsed}</span>
          </div>
        )}
        <button
          className={`btn clock-btn-animated ${data?.activeShift ? 'btn-danger' : 'btn-primary'} ${burst ? 'burst' : ''}`}
          style={{ marginTop: 10 }}
          onClick={handleClockClick}
        >
          <Clock size={18} />
          {data?.activeShift ? 'Clock out now' : 'Clock in now'}
        </button>
      </div>

      <p className="section-label">Recent logs</p>
      <div className="card">
        {logs.length === 0 && <p className="list-sub">No time logs recorded yet.</p>}
        {logs.map((log) => (
          <div className="list-item" key={log._id}>
            <div>
              <p className="list-title">{log.date} <span style={{ fontWeight: 500, color: 'var(--accent-primary)', fontSize: 12 }}>• {log.status}</span></p>
              <p className="list-sub">{log.note || (log.status === 'on-duty' ? 'Shift in progress (offline-safe)' : 'Regular shift')}</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <strong>{log.hours} hrs</strong>
              <button className="icon-btn" onClick={() => confirmDelete(log)} aria-label="Delete log">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <div className="row-between" style={{ marginBottom: 14 }}>
              <h2 style={{ fontSize: 20 }}>Add past log</h2>
              <button className="icon-btn" onClick={() => setShowModal(false)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Date</label>
                <input className="input" type="date" value={form.date} onChange={e => setForm({ ...form, date: e.target.value })} required />
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Hours rendered</label>
                  <input className="input" type="number" step="0.5" min="0" value={form.hours} onChange={e => setForm({ ...form, hours: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Status</label>
                  <select className="select" value={form.status} onChange={e => setForm({ ...form, status: e.target.value })}>
                    <option value="completed">Completed</option>
                    <option value="late">Late</option>
                    <option value="make-up">Make-up</option>
                    <option value="absent">Absent</option>
                  </select>
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Note (optional)</label>
                <input className="input" type="text" placeholder="e.g. Set up office PCs" value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} />
              </div>
              <button className="btn btn-primary" type="submit">Save past log</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}