import React, { useState } from 'react';
import { ChevronLeft, Download, Printer } from 'lucide-react';

export default function ExportDTR({ logs, onBack }) {
  const [range, setRange] = useState('all');

  const exportCsv = () => {
    const header = 'Date,Status,Hours,Note\n';
    const rows = logs.map(l => `${l.date},${l.status},${l.hours},"${(l.note || '').replace(/"/g, '""')}"`).join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'OJT_DTR_Export.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const total = logs.reduce((s, l) => s + Number(l.hours || 0), 0);

  return (
    <div>
      <button className="back-btn" onClick={onBack}><ChevronLeft size={18} /> Back</button>
      <h1 className="page-title" style={{ marginBottom: 12 }}>Export DTR</h1>

      <div className="pill-tabs">
        {['week', 'month', 'all'].map((r) => (
          <button key={r} className={`pill-tab ${range === r ? 'active' : ''}`} onClick={() => setRange(r)}>
            {r === 'week' ? 'This week' : r === 'month' ? 'This month' : 'All'}
          </button>
        ))}
      </div>

      <div className="card">
        <table className="dtr-table">
          <thead>
            <tr><th>Date</th><th>Status</th><th>Hrs</th></tr>
          </thead>
          <tbody>
            {logs.map((l) => (
              <tr key={l._id}>
                <td>{l.date}</td>
                <td>{l.status}</td>
                <td>{l.hours}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p style={{ marginTop: 12, fontWeight: 800 }}>Total {total.toFixed(2)} hrs</p>
      </div>

      <div className="grid-2">
        <button className="btn btn-primary" onClick={() => window.print()}>
          <Printer size={16} /> Export as PDF
        </button>
        <button className="btn btn-secondary" onClick={exportCsv}>
          <Download size={16} /> Export as Excel
        </button>
      </div>
    </div>
  );
}
