import React, { useState } from 'react';
import { ChevronLeft } from 'lucide-react';

export default function Reminders({ data, onSaveSettings, onBack }) {
  const [reminders, setReminders] = useState(
    data?.settings?.reminders || {
      clockIn: { enabled: true, label: 'Mon to Fri, 7:45 AM' },
      clockOut: { enabled: true, label: 'Mon to Fri, 5:00 PM' },
      forgotLog: { enabled: true, label: '6:30 PM if no clock-out yet' },
      journal: { enabled: true, label: 'Every day, 8:00 PM' }
    }
  );

  const toggle = async (key) => {
    const updated = {
      ...reminders,
      [key]: { ...reminders[key], enabled: !reminders[key].enabled }
    };
    setReminders(updated);
    await onSaveSettings({ reminders: updated });
  };

  const labels = [
    ['clockIn', 'Clock-in reminder'],
    ['clockOut', 'Clock-out reminder'],
    ['forgotLog', 'Forgot to log alert'],
    ['journal', 'Journal reminder']
  ];

  return (
    <div>
      <button className="back-btn" onClick={onBack}><ChevronLeft size={18} /> Back</button>
      <h1 className="page-title" style={{ marginBottom: 4 }}>Reminders</h1>
      <p className="page-subtitle" style={{ marginBottom: 14 }}>Never forget to log your hours</p>

      <div className="card">
        {labels.map(([key, title]) => (
          <div className="list-item" key={key}>
            <div>
              <p className="list-title">{title}</p>
              <p className="list-sub">{reminders[key]?.label}</p>
            </div>
            <label className="switch">
              <input type="checkbox" checked={Boolean(reminders[key]?.enabled)} onChange={() => toggle(key)} />
              <span className="slider" />
            </label>
          </div>
        ))}
      </div>
    </div>
  );
}
