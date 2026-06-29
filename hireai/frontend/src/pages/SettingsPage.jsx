import React, { useState } from 'react';
import { useApp } from '../App.jsx';
import api from '../utils/api.js';

export default function SettingsPage() {
  const { user, setUser, settings, setSettings, showToast, logout } = useApp();
  const [s, setS] = useState({ ...settings });
  const [acc, setAcc] = useState({ name: user.name, email: user.email, password: '' });

  const saveSettings = () => {
    setSettings(s);
    showToast('Settings saved.');
  };

  const updateAccount = async () => {
    try {
      const { data } = await api.patch('/auth/me', acc);
      setUser((u) => ({ ...u, ...data.user }));
      showToast('Account updated.');
    } catch {
      setUser((u) => ({ ...u, name: acc.name, email: acc.email }));
      showToast('Account updated (offline).');
    }
  };

  return (
    <div className="g2">
      <div className="card">
        <div className="card-header"><span className="card-title">AI settings</span></div>
        <div className="form-group">
          <label>OpenAI model</label>
          <select value={s.model} onChange={(e) => setS((x) => ({ ...x, model: e.target.value }))}>
            <option value="gpt-4o">gpt-4o (recommended)</option>
            <option value="gpt-4-turbo">gpt-4-turbo</option>
            <option value="gpt-3.5-turbo">gpt-3.5-turbo</option>
          </select>
        </div>
        <div className="form-group">
          <label>Default interview duration (min)</label>
          <input type="number" min={15} max={120} value={s.dur} onChange={(e) => setS((x) => ({ ...x, dur: +e.target.value }))} />
        </div>
        <div className="form-group">
          <label>Default questions per interview</label>
          <input type="number" min={2} max={15} value={s.qCount} onChange={(e) => setS((x) => ({ ...x, qCount: +e.target.value }))} />
        </div>
        <div className="form-group">
          <label>Coding problems per session</label>
          <input type="number" min={1} max={5} value={s.codingCount} onChange={(e) => setS((x) => ({ ...x, codingCount: +e.target.value }))} />
        </div>
        <button className="btn btn-primary" onClick={saveSettings}>Save settings</button>
      </div>

      <div className="card">
        <div className="card-header"><span className="card-title">Account</span></div>
        <div className="form-group">
          <label>Full name</label>
          <input value={acc.name} onChange={(e) => setAcc((a) => ({ ...a, name: e.target.value }))} />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input type="email" value={acc.email} onChange={(e) => setAcc((a) => ({ ...a, email: e.target.value }))} />
        </div>
        <div className="form-group">
          <label>New password</label>
          <input type="password" value={acc.password} onChange={(e) => setAcc((a) => ({ ...a, password: e.target.value }))} placeholder="Leave blank to keep current" />
        </div>
        <button className="btn" onClick={updateAccount}>Update account</button>
        <div style={{ height: '0.5px', background: 'var(--border)', margin: '12px 0' }} />
        <button className="btn btn-danger" onClick={logout}>Sign out</button>
      </div>
    </div>
  );
}
