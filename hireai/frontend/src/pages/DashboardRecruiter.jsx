import React, { useEffect, useState, useCallback } from 'react';
import { useApp } from '../App.jsx';
import api from '../utils/api.js';
import { initials } from '../utils/helpers.js';

const STATUS_BADGE = { shortlisted: 'badge-green', pending: 'badge-yellow', rejected: 'badge-red' };
const scoreColor = (v) => v >= 80 ? 'var(--text-success)' : v >= 65 ? '#4f46e5' : 'var(--text-warning)';

export default function DashboardRecruiter() {
  const { showToast } = useApp();
  const [candidates, setCandidates] = useState([]);
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  const load = useCallback(() => {
    api.get('/candidates')
      .then(({ data }) => setCandidates(data))
      .catch(() => setCandidates([]))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/candidates/${id}/status`, { status });
      setCandidates((prev) => prev.map((c) => c._id === id ? { ...c, status } : c));
      showToast(status === 'shortlisted' ? 'Candidate shortlisted!' : 'Candidate rejected.');
    } catch { showToast('Update failed.'); }
  };

  const exportCSV = () => {
    const rows = ['Name,Role,Resume,Coding,Interview,Overall,Status',
      ...candidates.map((c) => `${c.name},${c.role},${c.resumeScore},${c.codingScore},${c.interviewScore},${c.overallScore},${c.status}`)];
    const blob = new Blob([rows.join('\n')], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'candidates.csv';
    a.click();
    showToast('CSV downloaded!');
  };

  const visible = filter === 'all' ? candidates : candidates.filter((c) => c.status === filter);
  const total = candidates.length;
  const shortlisted = candidates.filter((c) => c.status === 'shortlisted').length;
  const pending = candidates.filter((c) => c.status === 'pending').length;
  const rejected = candidates.filter((c) => c.status === 'rejected').length;

  return (
    <div>
      <div className="stat-grid">
        <div className="stat"><div className="stat-label">Total candidates</div><div className="stat-value">{total}</div></div>
        <div className="stat"><div className="stat-label">Shortlisted</div><div className="stat-value">{shortlisted}</div></div>
        <div className="stat"><div className="stat-label">Pending review</div><div className="stat-value">{pending}</div></div>
        <div className="stat"><div className="stat-label">Rejected</div><div className="stat-value">{rejected}</div></div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Candidate pipeline</span>
          <button className="btn btn-primary btn-sm" onClick={exportCSV}>Export CSV</button>
        </div>

        <div className="tabs-row">
          {['all', 'shortlisted', 'pending', 'rejected'].map((f) => (
            <div key={f} className={`tab${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </div>
          ))}
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40 }}><span className="spinner" /></div>
        ) : visible.length === 0 ? (
          <div className="empty-state" style={{ gridColumn: '1/-1' }}>
            <div className="ei">👥</div>
            <p>No candidates yet. They appear here after completing interviews.</p>
          </div>
        ) : (
          <div className="cand-grid">
            {visible.map((c) => (
              <div key={c._id} className="cand-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <div className="cand-avatar">{initials(c.name)}</div>
                  <div>
                    <div style={{ fontSize: 13, fontWeight: 500 }}>{c.name}</div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>{c.role}</div>
                  </div>
                  <div style={{ marginLeft: 'auto' }}>
                    <span className={`badge ${STATUS_BADGE[c.status]}`}>{c.status}</span>
                  </div>
                </div>
                <div style={{ fontSize: 24, fontWeight: 500, marginBottom: 8, color: scoreColor(c.overallScore) }}>{c.overallScore}%</div>
                <div style={{ marginBottom: 10 }}>
                  {[['Resume', c.resumeScore], ['Coding', c.codingScore], ['Interview', c.interviewScore]].map(([label, val]) => (
                    <div key={label} className="srow">
                      <span className="srow-label">{label}</span>
                      <div className="pbar-wrap" style={{ flex: 1 }}>
                        <div className="pbar" style={{ width: `${val}%`, background: scoreColor(val) }} />
                      </div>
                      <span className="srow-value">{val}</span>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: 5 }}>
                  <button className="btn btn-success" style={{ flex: 1, justifyContent: 'center', fontSize: 11 }} onClick={() => updateStatus(c._id, 'shortlisted')}>Accept</button>
                  <button className="btn btn-danger" style={{ flex: 1, justifyContent: 'center', fontSize: 11 }} onClick={() => updateStatus(c._id, 'rejected')}>Reject</button>
                  <button className="btn btn-sm" onClick={() => showToast(`${c.name}: Resume ${c.resumeScore}%, Coding ${c.codingScore}%, Interview ${c.interviewScore}%`)}>View</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
