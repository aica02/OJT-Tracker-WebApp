import React from 'react';
import { ChevronLeft } from 'lucide-react';

export default function SpendingSummary({ data, expenses, onBack }) {
  const dailyLimit = data?.settings?.dailyLimit ?? 177;
  const days = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];
  const totalsByDay = [0, 0, 0, 0, 0, 0, 0];

  expenses.forEach((e) => {
    const dt = new Date(e.date + 'T00:00:00');
    if (isNaN(dt)) return;
    const idx = (dt.getDay() + 6) % 7; // Mon=0 ... Sun=6
    totalsByDay[idx] += Number(e.amount || 0);
  });

  const maxVal = Math.max(dailyLimit * 1.3, ...totalsByDay, 100);
  const limitPct = Math.round((dailyLimit / maxVal) * 100);
  const overDays = totalsByDay.filter(v => v > dailyLimit).length;

  const topCat = expenses.length
    ? Object.entries(
        expenses.reduce((acc, e) => {
          acc[e.category] = (acc[e.category] || 0) + Number(e.amount);
          return acc;
        }, {})
      ).sort((a, b) => b[1] - a[1])[0][0]
    : '—';

  return (
    <div>
      <button className="back-btn" onClick={onBack}><ChevronLeft size={18} /> Back</button>
      <h1 className="page-title" style={{ marginBottom: 14 }}>Spending</h1>

      <div className="card">
        <div className="row-between">
          <span className="stat-label">Spent total</span>
          <span style={{ fontSize: 22, fontWeight: 800 }}>₱{(data?.totalSpent ?? 0).toLocaleString()}</span>
        </div>

        <div className="chart-wrap">
          <div className="chart-limit-line" style={{ bottom: `${limitPct}%` }} />
          {days.map((d, i) => {
            const val = totalsByDay[i];
            const h = val ? Math.round((val / maxVal) * 100) : 0;
            return (
              <div key={i} className="bar-col">
                {h > 0 && <div className={`bar-fill ${val > dailyLimit ? 'over' : ''}`} style={{ height: `${h}%` }} />}
                <span className="bar-label">{d}</span>
              </div>
            );
          })}
        </div>
        <p className="list-sub" style={{ marginTop: 28 }}>Dashed line is your ₱{dailyLimit} daily limit</p>
      </div>

      <div className="grid-2">
        <div className="card card-lavender" style={{ marginBottom: 0 }}>
          <p className="stat-label">Top category</p>
          <div className="big-stat" style={{ fontSize: 22 }}>{topCat}</div>
        </div>
        <div className="card card-sky" style={{ marginBottom: 0 }}>
          <p className="stat-label">Days over limit</p>
          <div className="big-stat" style={{ fontSize: 22 }}>{overDays}</div>
        </div>
      </div>
    </div>
  );
}
