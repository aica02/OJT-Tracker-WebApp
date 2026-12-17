import React from 'react';
import { ChevronRight } from 'lucide-react';

export default function More({ data, onNavigate, onToggleDark }) {
  const darkMode = Boolean(data?.settings?.darkMode);

  const items = [
    { id: 'reminders', label: 'Reminders' },
    { id: 'export-dtr', label: 'Export DTR' },
    { id: 'attendance', label: 'Attendance' },
    { id: 'budget-setup', label: 'Budget setup' },
    { id: 'spending', label: 'Spending summary' },
    { id: 'monthly', label: 'Monthly summary' }
  ];

  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">More</h1>
      </div>

      <div className="card">
        {items.map((item) => (
          <button key={item.id} className="menu-row" onClick={() => onNavigate(item.id)}>
            <span>{item.label}</span>
            <ChevronRight size={18} color="var(--text-muted)" />
          </button>
        ))}

        <div className="menu-row" style={{ cursor: 'default' }}>
          <span>Dark mode</span>
          <label className="switch">
            <input type="checkbox" checked={darkMode} onChange={onToggleDark} />
            <span className="slider" />
          </label>
        </div>
      </div>
    </div>
  );
}
