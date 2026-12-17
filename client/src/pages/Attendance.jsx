import React from 'react';
import { ChevronLeft } from 'lucide-react';

export default function Attendance({ data, logs, onBack }) {
  const highlights = logs.filter(l => ['late', 'absent', 'make-up'].includes(l.status));

  return (
    <div>
      <button className="back-btn" onClick={onBack}><ChevronLeft size={18} /> Back</button>
      <h1 className="page-title" style={{ marginBottom: 14 }}>Attendance</h1>

      <div className="grid-2">
        <div className="card card-lavender" style={{ marginBottom: 0 }}>
          <p className="stat-label">Absent / Late</p>
          <div className="big-stat" style={{ fontSize: 24 }}>{data?.absentCount ?? 0} / {data?.lateCount ?? 0}</div>
        </div>
        <div className="card card-sky" style={{ marginBottom: 0 }}>
          <p className="stat-label">Make-up</p>
          <div className="big-stat" style={{ fontSize: 24 }}>{data?.makeupHours ?? 0} hrs</div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <p className="stat-label">Remaining</p>
        <div className="big-stat" style={{ fontSize: 26 }}>{data?.hoursLeft ?? 0} hrs left</div>
        <p className="list-sub">About {data?.workingDaysLeft ?? 0} working days remaining{data?.estimatedFinishDate ? ` • Est. finish: ${data.estimatedFinishDate}` : ''}</p>
      </div>

      <p className="section-label">Recent</p>
      <div className="card">
        {highlights.length === 0 && <p className="list-sub">No absences, lates, or make-up logs.</p>}
        {highlights.map((h) => (
          <div className="list-item" key={h._id}>
            <div>
              <p className="list-title">{h.status.toUpperCase()}, {h.date}</p>
              <p className="list-sub">{h.note}</p>
            </div>
            <span style={{ fontWeight: 700 }}>{h.hours} hrs</span>
          </div>
        ))}
      </div>
    </div>
  );
}
