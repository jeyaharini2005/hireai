import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../App.jsx';
import api from '../utils/api.js';

export default function DashboardCandidate() {
  const { user } = useApp();
  const navigate = useNavigate();
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/interviews/mine')
      .then(({ data }) => setInterviews(data))
      .catch(() => setInterviews([]))
      .finally(() => setLoading(false));
  }, []);

  const completed = interviews.filter((i) => i.submitted);
  const avgScore = completed.length
    ? Math.round(completed.reduce((a, b) => a + b.overallScore, 0) / completed.length)
    : 0;

  return (
    <div>
      {/* Stats */}
      <div className="stat-grid">
        <div className="stat"><div className="stat-label">Interviews</div><div className="stat-value">{interviews.length}</div></div>
        <div className="stat"><div className="stat-label">Completed</div><div className="stat-value">{completed.length}</div></div>
        <div className="stat"><div className="stat-label">Avg score</div><div className="stat-value">{avgScore ? `${avgScore}%` : '—'}</div></div>
        <div className="stat"><div className="stat-label">Skills</div><div className="stat-value">{user.skills?.length || 0}</div></div>
      </div>

      <div className="g2">
        <div>
          <div className="card">
            <div className="card-header">
              <span className="card-title">Your interviews</span>
              <button className="btn btn-primary btn-sm" onClick={() => navigate('/interview')}>Start new</button>
            </div>
            {loading ? (
              <div style={{ textAlign: 'center', padding: 20 }}><span className="spinner" /></div>
            ) : interviews.length === 0 ? (
              <div className="empty-state">
                <div className="ei">🎤</div>
                <p>No interviews yet.</p>
                <button className="btn btn-primary" onClick={() => navigate('/interview')}>Start your first</button>
              </div>
            ) : (
              <table className="tbl">
                <thead><tr><th>Role</th><th>Date</th><th>Score</th><th>Status</th></tr></thead>
                <tbody>
                  {interviews.map((i) => (
                    <tr key={i._id || i.id}>
                      <td>{i.jobRole}</td>
                      <td>{new Date(i.createdAt || i.date).toLocaleDateString()}</td>
                      <td>{i.submitted ? `${i.overallScore}%` : '—'}</td>
                      <td><span className={`badge ${i.submitted ? 'badge-green' : 'badge-blue'}`}>{i.submitted ? 'Done' : 'In progress'}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        <div>
          <div className="card">
            <div className="card-header"><span className="card-title">Skill snapshot</span></div>
            {!user.skills?.length ? (
              <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Upload a resume to see your skills.</div>
            ) : (
              user.skills.slice(0, 6).map((s) => (
                <div key={s.name} style={{ marginBottom: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 3 }}>
                    <span>{s.name}</span><span>{s.level}%</span>
                  </div>
                  <div className="pbar-wrap">
                    <div className="pbar" style={{ width: `${s.level}%`, background: '#4f46e5' }} />
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="card">
            <div className="card-header"><span className="card-title">Quick start</span></div>
            <div style={{ display: 'flex', gap: 8 }}>
              {[['📄', 'Resume', '/resume'], ['🎤', 'Interview', '/interview'], ['💻', 'Coding', '/coding']].map(([icon, label, to]) => (
                <button
                  key={to}
                  className="btn"
                  style={{ flex: 1, justifyContent: 'center', flexDirection: 'column', gap: 4, padding: 10, height: 'auto', fontSize: 11 }}
                  onClick={() => navigate(to)}
                >
                  {icon}<br />{label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
