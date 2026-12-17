import React from 'react';
import { ChevronLeft } from 'lucide-react';

export default function MonthlySummary({ data, onBack }) {
  const target = data?.settings?.targetHours ?? 500;
  const completed = data?.completedHours ?? 0;
  const pct = Math.round((completed / target) * 100);

  return (
    <div>
      <button className="back-btn" onClick={onBack}><ChevronLeft size={18} /> Back</button>
      <h1 className="page-title" style={{ marginBottom: 14 }}>December summary</h1>

      <div className="grid-2">
        <div className="card card-lavender" style={{ marginBottom: 0 }}>
          <p className="stat-label">Hours logged</p>
          <div className="big-stat" style={{ fontSize: 24 }}>{completed} hrs</div>
        </div>
        <div className="card card-sky" style={{ marginBottom: 0 }}>
          <p className="stat-label">Spent</p>
          <div className="big-stat" style={{ fontSize: 24 }}>₱{(data?.totalSpent ?? 0).toLocaleString()}</div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="list-item"><span className="list-title">OJT progress</span><span>{completed} / {target} hrs ({pct}%)</span></div>
        <div className="list-item"><span className="list-title">Journal entries</span><span>{data?.journalCount ?? 0}</span></div>
        <div className="list-item"><span className="list-title">Late</span><span>{data?.lateCount ?? 0}</span></div>
        <div className="list-item"><span className="list-title">Absent</span><span>{data?.absentCount ?? 0}</span></div>
        <div className="list-item"><span className="list-title">Make-up hours</span><span>{data?.makeupHours ?? 0} hrs</span></div>
      </div>
    </div>
  );
}
