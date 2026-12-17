import React, { useState } from 'react';
import { Camera, FileDown, Trash2, Image as ImageIcon, X } from 'lucide-react';
import { api } from '../services/api';

function downloadEntryAsPdf(entry, userName = 'Angelica', photoUrl = '') {
  const win = window.open('', '_blank', 'width=800,height=900');
  if (!win) return;
  const imgSrc = photoUrl || entry.photoUrl || '';
  const html = `
    <!DOCTYPE html>
    <html>
    <head>
      <title>OJT Journal - ${entry.date}</title>
      <style>
        body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 40px; color: #1f1b4b; line-height: 1.6; }
        .header { border-bottom: 2px solid #6c52cf; padding-bottom: 14px; margin-bottom: 24px; }
        h1 { margin: 0; font-size: 24px; color: #1f1b4b; }
        .meta { color: #686387; font-size: 14px; margin-top: 6px; }
        .section { margin-bottom: 20px; }
        .label { font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em; color: #6c52cf; font-weight: 700; margin-bottom: 6px; }
        .box { background: #f6f4ff; border-radius: 10px; padding: 14px 16px; white-space: pre-wrap; }
        img { max-width: 100%; max-height: 360px; border-radius: 10px; margin-top: 10px; }
        @media print { button { display: none; } body { padding: 20px; } }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>OJT Daily Journal</h1>
        <div class="meta"><strong>Trainee:</strong> ${userName} &nbsp;|&nbsp; <strong>Report:</strong> ${entry.weekLabel} &nbsp;|&nbsp; <strong>Date:</strong> ${entry.date}</div>
      </div>
      <div class="section">
        <div class="label">Activities</div>
        <div class="box">${entry.activities}</div>
      </div>
      ${entry.learnings ? `
      <div class="section">
        <div class="label">Learnings</div>
        <div class="box">${entry.learnings}</div>
      </div>` : ''}
      ${imgSrc ? `
      <div class="section">
        <div class="label">Attached Photo</div>
        <img src="${imgSrc}" alt="Journal attachment" />
      </div>` : ''}
      <script>window.onload = () => { window.print(); };</script>
    </body>
    </html>
  `;
  win.document.write(html);
  win.document.close();
}

export default function Journal({ journals, userName, onAddJournal, onDeleteJournal }) {
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);
  const [weekLabel, setWeekLabel] = useState('Week 1 report');
  const [activities, setActivities] = useState('');
  const [learnings, setLearnings] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');

  // Lazy-loaded photo viewer modal state
  const [viewerUrl, setViewerUrl] = useState('');
  const [loadingPhotoId, setLoadingPhotoId] = useState(null);

  const handlePhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => setPhotoUrl(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!activities.trim()) return;
    await onAddJournal({ date, weekLabel, activities, learnings, photoUrl });
    setActivities('');
    setLearnings('');
    setPhotoUrl('');
  };

  const handleViewPhoto = async (entry) => {
    if (entry.photoUrl) {
      setViewerUrl(entry.photoUrl);
      return;
    }
    setLoadingPhotoId(entry._id);
    try {
      const res = await api.getJournalPhoto(entry._id);
      if (res?.photoUrl) {
        setViewerUrl(res.photoUrl);
      }
    } catch {
      alert('Could not load photo right now.');
    } finally {
      setLoadingPhotoId(null);
    }
  };

  const handleDownloadPdf = async (entry) => {
    let img = entry.photoUrl || '';
    if (!img && entry.hasPhoto && !String(entry._id).startsWith('local-')) {
      try {
        const res = await api.getJournalPhoto(entry._id);
        img = res?.photoUrl || '';
      } catch {}
    }
    downloadEntryAsPdf(entry, userName, img);
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Daily journal</h1>
          <p className="page-subtitle">{weekLabel}</p>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        <div className="grid-2">
          <div className="form-group">
            <label className="form-label">Week label</label>
            <input className="input" value={weekLabel} onChange={e => setWeekLabel(e.target.value)} />
          </div>
          <div className="form-group">
            <label className="form-label">Date</label>
            <input className="input" type="date" value={date} onChange={e => setDate(e.target.value)} />
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Add a photo (optional)</label>
          <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
            <Camera size={18} /> Choose photo
            <input type="file" accept="image/*" hidden onChange={handlePhoto} />
          </label>
          {photoUrl && <img src={photoUrl} alt="Journal preview" className="photo-preview" />}
        </div>

        <div className="form-group">
          <label className="form-label">Activities</label>
          <textarea
            className="textarea"
            placeholder="Updated the inventory sheet and helped set up two workstations."
            value={activities}
            onChange={e => setActivities(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Learnings (optional)</label>
          <textarea
            className="textarea"
            placeholder="How the office tags and tracks equipment."
            value={learnings}
            onChange={e => setLearnings(e.target.value)}
          />
        </div>

        <button className="btn btn-primary" type="submit">Save entry</button>
      </form>

      <p className="section-label">Past entries</p>
      {journals.length === 0 && (
        <div className="card"><p className="list-sub">No journal entries saved yet.</p></div>
      )}
      {journals.map((j) => {
        const showIcon = j.hasPhoto || Boolean(j.photoUrl);
        return (
          <div className="card" key={j._id}>
            <div className="row-between">
              <span className="list-title">{j.weekLabel}</span>
              <span className="list-sub">{j.date}</span>
            </div>
            <p style={{ marginTop: 8, fontSize: 14 }}>{j.activities}</p>
            {j.learnings && <p className="list-sub" style={{ marginTop: 6 }}>Learned: {j.learnings}</p>}

            <div className="row-between" style={{ marginTop: 12 }}>
              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button className="btn btn-secondary btn-sm" onClick={() => handleDownloadPdf(j)}>
                  <FileDown size={15} /> Download PDF
                </button>
                {showIcon && (
                  <button
                    className="btn btn-outline btn-sm"
                    onClick={() => handleViewPhoto(j)}
                    disabled={loadingPhotoId === j._id}
                    title="View attached photo"
                  >
                    <ImageIcon size={15} />
                    {loadingPhotoId === j._id ? 'Loading…' : 'Photo'}
                  </button>
                )}
              </div>
              <button className="icon-btn" onClick={() => onDeleteJournal(j._id)} aria-label="Delete entry">
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        );
      })}

      {viewerUrl && (
        <div className="modal-overlay" onClick={() => setViewerUrl('')}>
          <div className="modal-sheet" onClick={e => e.stopPropagation()} style={{ textAlign: 'center' }}>
            <div className="row-between" style={{ marginBottom: 12 }}>
              <h2 style={{ fontSize: 18 }}>Attached photo</h2>
              <button className="icon-btn" onClick={() => setViewerUrl('')} aria-label="Close photo">
                <X size={20} />
              </button>
            </div>
            <img src={viewerUrl} alt="Journal full view" style={{ width: '100%', maxHeight: '70vh', objectFit: 'contain', borderRadius: 12 }} />
          </div>
        </div>
      )}
    </div>
  );
}