import React, { useState } from 'react';
import { ChevronLeft } from 'lucide-react';

const CATEGORIES = ['Food', 'Fare', 'Bedspace', 'Supplies', 'Load', 'Other'];
const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', 'Del'];

export default function AddExpense({ onBack, onAddExpense }) {
  const [amountStr, setAmountStr] = useState('0');
  const [category, setCategory] = useState('Food');
  const [note, setNote] = useState('');

  const pressKey = (k) => {
    if (k === 'Del') {
      setAmountStr(prev => prev.length <= 1 ? '0' : prev.slice(0, -1));
      return;
    }
    if (k === '.' && amountStr.includes('.')) return;
    setAmountStr(prev => (prev === '0' && k !== '.' ? k : prev + k));
  };

  const handleSave = async () => {
    const amount = parseFloat(amountStr);
    if (!amount || amount <= 0) return;
    await onAddExpense({
      amount,
      category,
      note: note.trim(),
      date: new Date().toISOString().split('T')[0]
    });
    onBack();
  };

  return (
    <div>
      <button className="back-btn" onClick={onBack}>
        <ChevronLeft size={18} /> Back to Money
      </button>
      <h1 className="page-title" style={{ marginBottom: 12 }}>Add expense</h1>

      <div className="expense-display">
        <div className="expense-amount">₱ {amountStr}</div>
        <div className="expense-cat">{category}</div>
      </div>

      <div className="pill-tabs">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            className={`pill-tab ${category === c ? 'active' : ''}`}
            onClick={() => setCategory(c)}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="keypad">
        {KEYS.map((k) => (
          <button key={k} className="key-btn" onClick={() => pressKey(k)}>{k}</button>
        ))}
      </div>

      <div className="form-group">
        <label className="form-label">Note (optional)</label>
        <input
          className="input"
          placeholder="Lunch near campus"
          value={note}
          onChange={e => setNote(e.target.value)}
        />
      </div>

      <button className="btn btn-primary" onClick={handleSave}>Add</button>
    </div>
  );
}
