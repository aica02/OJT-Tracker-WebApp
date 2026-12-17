import React from 'react';
import { Home, Clock, BookOpen, Wallet, MoreHorizontal } from 'lucide-react';

const TABS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'hours', label: 'Hours', icon: Clock },
  { id: 'journal', label: 'Journal', icon: BookOpen },
  { id: 'money', label: 'Money', icon: Wallet },
  { id: 'more', label: 'More', icon: MoreHorizontal }
];

export default function BottomNav({ activeTab, onChange }) {
  const effectiveTab = ['reminders', 'export-dtr', 'attendance', 'budget-setup', 'spending', 'monthly'].includes(activeTab)
    ? 'more'
    : activeTab === 'add-expense'
    ? 'money'
    : activeTab;

  return (
    <nav className="bottom-nav">
      {TABS.map(({ id, label, icon: Icon }) => (
        <button
          key={id}
          className={`nav-item ${effectiveTab === id ? 'active' : ''}`}
          onClick={() => onChange(id)}
        >
          <Icon size={22} strokeWidth={effectiveTab === id ? 2.4 : 2} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}
