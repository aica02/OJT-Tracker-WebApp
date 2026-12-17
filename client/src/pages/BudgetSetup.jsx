import React, { useState } from 'react';
import { ChevronLeft } from 'lucide-react';

export default function BudgetSetup({ data, onSaveSettings, onBack }) {
  const s = data?.settings || {};
  const [weeklyAllowance, setWeeklyAllowance] = useState(s.weeklyAllowance ?? 2000);
  const [warnings, setWarnings] = useState(s.warnings || { at50: true, at80: true, at100: true });
  const dailyLimit = Math.round((Number(weeklyAllowance) || 0) / 7);

  const handleSave = async () => {
    await onSaveSettings({
      weeklyAllowance: Number(weeklyAllowance),
      dailyLimit,
      warnings
    });
    onBack();
  };

  return (
    <div>
      <button className="back-btn" onClick={onBack}><ChevronLeft size={18} /> Back</button>
      <h1 className="page-title" style={{ marginBottom: 14 }}>Budget setup</h1>

      <div className="card">
        <div className="form-group">
          <label className="form-label">Weekly allowance (₱)</label>
          <input className="input" type="number" value={weeklyAllowance} onChange={e => setWeeklyAllowance(e.target.value)} />
          <p className="list-sub" style={{ marginTop: 6 }}>Resets every Sunday</p>
        </div>

        <div className="card card-sky" style={{ marginBottom: 14 }}>
          <p className="stat-label">Daily limit</p>
          <p className="big-stat" style={{ fontSize: 24 }}>₱{dailyLimit} / day</p>
        </div>

        <p className="section-label">Warnings</p>
        {[['at50', 'At 50% spent'], ['at80', 'At 80% spent'], ['at100', 'At 100% spent']].map(([key, label]) => (
          <div className="list-item" key={key}>
            <span className="list-title">{label}</span>
            <label className="switch">
              <input
                type="checkbox"
                checked={Boolean(warnings[key])}
                onChange={() => setWarnings(w => ({ ...w, [key]: !w[key] }))}
              />
              <span className="slider" />
            </label>
          </div>
        ))}

        <button className="btn btn-primary" style={{ marginTop: 16 }} onClick={handleSave}>Save budget</button>
      </div>
    </div>
  );
}
