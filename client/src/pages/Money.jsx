import React, { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';

const COLORS = ['#6c52cf', '#5eb3ff', '#f3a712', '#1fa67a', '#e05260', '#9f8fe8'];
const CATEGORIES = ['Food', 'Fare', 'School / Work', 'Supplies', 'Others'];

export default function Money({ data, expenses, onNavigate, onUpdateExpense, onDeleteExpense }) {
  const settings = data?.settings || { weeklyAllowance: 2000, dailyLimit: 177 };
  const allowanceLeft = data?.allowanceLeft ?? settings.weeklyAllowance;
  const totalSpent = data?.totalSpent ?? 0;

  const [editing, setEditing] = useState(null);
  const [editForm, setEditForm] = useState({ category: 'Food', amount: '', note: '', date: '' });

  const categoryTotals = useMemo(() => {
    const map = {};
    expenses.forEach(e => {
      map[e.category] = (map[e.category] || 0) + (Number(e.amount) || 0);
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  }, [expenses]);

  const maxCatValue = categoryTotals.length > 0 ? Math.max(...categoryTotals.map(([, v]) => v)) : 1;

  const openEdit = (exp) => {
    setEditing(exp);
    setEditForm({
      category: exp.category || 'Food',
      amount: String(exp.amount ?? ''),
      note: exp.note || '',
      date: exp.date || new Date().toISOString().split('T')[0]
    });
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    if (!editing) return;
    await onUpdateExpense(editing._id, {
      category: editForm.category,
      amount: Number(editForm.amount) || 0,
      note: editForm.note,
      date: editForm.date
    });
    setEditing(null);
  };

  const confirmDelete = (exp) => {
    if (window.confirm(`Delete ₱${Number(exp.amount).toLocaleString()} (${exp.category})?`)) {
      onDeleteExpense(exp._id);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Allowance & Money</h1>
          <p className="page-subtitle">Stay on budget every day</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => onNavigate('add-expense')}>
          <Plus size={16} /> Add
        </button>
      </div>

      <div className="card card-sky">
        <p className="stat-label">Left for this week</p>
        <div className="big-stat">₱{allowanceLeft.toLocaleString()}</div>
        <p className="list-sub" style={{ marginTop: 6 }}>Spent ₱{totalSpent.toLocaleString()} of ₱{settings.weeklyAllowance.toLocaleString()} • Daily limit ₱{settings.dailyLimit}</p>
      </div>

      <p className="section-label">Where it went</p>
      <div className="card">
        {categoryTotals.length === 0 ? (
          <p className="list-sub">No expenses logged yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {categoryTotals.map(([cat, val], idx) => {
              const barPct = Math.max(4, Math.round((val / maxCatValue) * 100));
              const sharePct = totalSpent > 0 ? Math.round((val / totalSpent) * 100) : 0;
              return (
                <div key={cat}>
                  <div className="row-between" style={{ marginBottom: 4, fontSize: 13 }}>
                    <span style={{ fontWeight: 600 }}>{cat}</span>
                    <span>
                      <strong>₱{val.toLocaleString()}</strong>{' '}
                      <span className="list-sub">({sharePct}%)</span>
                    </span>
                  </div>
                  <div style={{ width: '100%', height: 10, borderRadius: 99, background: 'rgba(108,82,207,0.12)', overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${barPct}%`,
                        height: '100%',
                        borderRadius: 99,
                        backgroundColor: COLORS[idx % COLORS.length],
                        transition: 'width 0.35s ease'
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <p className="section-label">Recent expenses</p>
      <div className="card">
        {expenses.length === 0 && <p className="list-sub">Tap + Add to record your first expense.</p>}
        {expenses.map((exp) => (
          <div className="list-item" key={exp._id}>
            <div style={{ minWidth: 0, flex: 1 }}>
              <p className="list-title">{exp.category}</p>
              <p className="list-sub">{exp.note || exp.date}</p>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <strong>-₱{Number(exp.amount).toLocaleString()}</strong>
              <button className="icon-btn" onClick={() => openEdit(exp)} aria-label="Edit expense" title="Edit">
                <Pencil size={15} />
              </button>
              <button className="icon-btn" onClick={() => confirmDelete(exp)} aria-label="Delete expense" title="Delete">
                <Trash2 size={15} />
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && (
        <div className="modal-overlay" onClick={() => setEditing(null)}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()}>
            <div className="row-between" style={{ marginBottom: 14 }}>
              <h2 style={{ fontSize: 20 }}>Edit expense</h2>
              <button className="icon-btn" onClick={() => setEditing(null)}><X size={20} /></button>
            </div>
            <form onSubmit={handleSaveEdit}>
              <div className="form-group">
                <label className="form-label">Category</label>
                <select className="select" value={editForm.category} onChange={e => setEditForm({ ...editForm, category: e.target.value })}>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="grid-2">
                <div className="form-group">
                  <label className="form-label">Amount (₱)</label>
                  <input className="input" type="number" step="0.01" min="0" value={editForm.amount} onChange={e => setEditForm({ ...editForm, amount: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Date</label>
                  <input className="input" type="date" value={editForm.date} onChange={e => setEditForm({ ...editForm, date: e.target.value })} required />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Note (optional)</label>
                <input className="input" type="text" value={editForm.note} onChange={e => setEditForm({ ...editForm, note: e.target.value })} />
              </div>
              <button className="btn btn-primary" type="submit">Save changes</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}