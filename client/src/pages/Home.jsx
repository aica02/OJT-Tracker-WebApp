import React, { useState, useEffect } from 'react';
import { Clock, PlusCircle, Wifi, WifiOff, RefreshCw } from 'lucide-react';

export default function Home({ data, online, connecting, onRefresh, onNavigate, onClockToggle }) {
  const [burst, setBurst] = useState(false);
  const [greeting, setGreeting] = useState(() => timeBasedGreeting());
  const settings = data?.settings || { userName: 'Angelica', targetHours: 500, hoursPerDay: 8, dailyLimit: 177 };
  const completed = data?.completedHours ?? 0;
  const left = data?.hoursLeft ?? settings.targetHours;
  const pct = Math.min(100, Math.round((completed / settings.targetHours) * 100));
  const days = ['M', 'T', 'W', 'T', 'F'];

  // Keeps the greeting in sync with real time if the app stays open across day parts
  useEffect(() => {
    const tick = () => setGreeting(timeBasedGreeting());
    const id = setInterval(tick, 60000);
    return () => clearInterval(id);
  }, []);

  function timeBasedGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    if (hour < 21) return 'Good evening';
    return 'Good evening';
  }

  const handleClockClick = () => {
    setBurst(true);
    setTimeout(() => setBurst(false), 450);
    onClockToggle();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <p className="page-subtitle">{greeting}</p>
          <h1 className="page-title">Hi, {settings.userName}</h1>
        </div>
        <div className="sync-controls">
          <span className={`sync-badge ${connecting ? 'connecting' : online ? '' : 'offline'}`}>
            {connecting ? (
              <RefreshCw size={12} className="spin" />
            ) : online ? (
              <Wifi size={12} />
            ) : (
              <WifiOff size={12} />
            )}
            {connecting ? 'Connecting…' : online ? 'Synced' : 'Local'}
          </span>
          <button
            type="button"
            className="refresh-btn"
            onClick={onRefresh}
            disabled={connecting}
            title="Refresh backend sync"
            aria-label="Refresh backend sync"
          >
            <RefreshCw size={14} className={connecting ? 'spin' : ''} />
          </button>
        </div>
      </div>

      <div className="card card-lavender">
        <p className="stat-label">Your OJT progress</p>
        <div className="big-stat">{completed} <span style={{ fontSize: 18, fontWeight: 600 }}>of {settings.targetHours} hrs</span></div>
        <div className="progress-track">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <p className="list-sub">{left} hrs left • About {data?.workingDaysLeft ?? 0} working days at {settings.hoursPerDay} hrs a day{data?.estimatedFinishDate ? ` • Est. finish: ${data.estimatedFinishDate}` : ''}</p>

        <div className="week-strip">
          {days.map((d, idx) => (
            <div key={idx} className={`week-day ${idx < 3 ? 'logged' : ''}`}>{d}</div>
          ))}
        </div>
      </div>

      <div className="grid-2">
        <div className="card" style={{ marginBottom: 0 }}>
          <p className="stat-label">Allowance left</p>
          <div className="big-stat" style={{ fontSize: 24 }}>₱{(data?.allowanceLeft ?? 0).toLocaleString()}</div>
        </div>
        <div className="card card-sky" style={{ marginBottom: 0 }}>
          <p className="stat-label">Daily limit</p>
          <div className="big-stat" style={{ fontSize: 24 }}>₱{settings.dailyLimit}</div>
        </div>
      </div>

      <p className="section-label">Quick actions</p>
      <div className="grid-2">
        <button
          className={`btn clock-btn-animated ${data?.activeShift ? 'btn-danger' : 'btn-primary'} ${burst ? 'burst' : ''}`}
          onClick={handleClockClick}
        >
          <Clock size={18} />
          {data?.activeShift ? 'Clock out' : 'Clock in'}
        </button>
        <button className="btn btn-secondary" onClick={() => onNavigate('add-expense')}>
          <PlusCircle size={18} />
          Add expense
        </button>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <p className="stat-label">Tip of the day</p>
        <p className="list-title" style={{ fontWeight: 600 }}>Your active clock-in stays running even if you close the app or go offline.</p>
      </div>

      <div className="card" onClick={() => onNavigate('journal')} style={{ cursor: 'pointer' }}>
        <div className="row-between">
          <div>
            <p className="list-title">Journal for today is waiting</p>
            <p className="list-sub">Add activities and download as PDF</p>
          </div>
          <span style={{ color: 'var(--accent-primary)', fontWeight: 700 }}>→</span>
        </div>
      </div>
    </div>
  );
}