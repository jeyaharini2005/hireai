import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../App.jsx';
import { useApp as _useApp } from '../App.jsx';

function generateFeedback(r) {
  const fb = [];
  if (r.technical >= 80) fb.push({ icon: '✅', text: 'Strong command of technical concepts and problem-solving approach.' });
  else fb.push({ icon: '💡', text: 'Review core technical concepts — some gaps in depth were noted.' });
  if (r.communication >= 75) fb.push({ icon: '✅', text: 'Clear communication with well-structured answers.' });
  else fb.push({ icon: '💡', text: 'Work on structuring answers with context, approach, and conclusion.' });
  if (r.codingScore >= 80) fb.push({ icon: '✅', text: 'Efficient code with good complexity awareness.' });
  else fb.push({ icon: '⚠️', text: 'Coding solutions were correct but could be more optimised.' });
  if (r.confidence >= 70) fb.push({ icon: '✅', text: 'Confident delivery — showed composure throughout.' });
  else fb.push({ icon: '💡', text: 'Practice mock interviews to build confidence in real-time responses.' });
  fb.push({ icon: '⭐', text: `Overall: ${r.overall >= 80 ? 'excellent — ready for an offer' : 'good — one more round recommended'}.` });
  return fb;
}

const EMOS = [['😊 Confident', 45, 'var(--text-success)'], ['😐 Neutral', 28, 'var(--text-secondary)'], ['🤔 Thinking', 17, 'var(--text-warning)'], ['😰 Nervous', 10, 'var(--text-danger)']];

export default function ResultsPage() {
  const { results, showToast } = _useApp();
  const navigate = useNavigate();

  if (!results) {
    return (
      <div className="empty-state">
        <div className="ei">📊</div>
        <p>Complete an interview to see your results here.</p>
        <button className="btn btn-primary" onClick={() => navigate('/interview')}>Start interview</button>
      </div>
    );
  }

  const r = results;
  const circumference = 207;
  const offset = Math.round(circumference - circumference * r.overall / 100);
  const verdict = r.overall >= 80 ? 'Excellent — strong hire recommendation' : r.overall >= 65 ? 'Good — recommended for next round' : 'Needs improvement — consider re-evaluation';
  const scores = [
    { l: 'Technical', v: r.technical, c: '#4f46e5' },
    { l: 'Communication', v: r.communication, c: 'var(--text-success)' },
    { l: 'Coding', v: r.codingScore, c: 'var(--text-warning)' },
    { l: 'Confidence', v: r.confidence, c: '#0ea5e9' },
  ];

  return (
    <div>
      <div className="result-hero">
        <div>
          <div style={{ fontSize: 11, opacity: 0.6, marginBottom: 4 }}>{r.jobRole} · {r.date}</div>
          <div style={{ fontSize: 18, fontWeight: 500, marginBottom: 4 }}>Interview complete</div>
          <div style={{ fontSize: 12, opacity: 0.7 }}>{verdict}</div>
          <button className="btn btn-sm" style={{ background: 'rgba(255,255,255,.12)', color: '#fff', borderColor: 'rgba(255,255,255,.2)', marginTop: 10 }}
            onClick={() => showToast('Generating PDF… (connect backend /api/reports for real export)')}>
            Download PDF report
          </button>
        </div>
        <div className="score-ring">
          <svg width="80" height="80" viewBox="0 0 80 80">
            <circle cx="40" cy="40" r="33" fill="none" stroke="rgba(255,255,255,.15)" strokeWidth="7" />
            <circle cx="40" cy="40" r="33" fill="none" stroke="#4ade80" strokeWidth="7"
              strokeDasharray="207" strokeDashoffset={offset} strokeLinecap="round" />
          </svg>
          <div className="score-ring-text">
            <span style={{ fontSize: 18, fontWeight: 500, color: '#fff' }}>{r.overall}</span>
            <span style={{ fontSize: 9, color: 'rgba(255,255,255,.5)' }}>overall</span>
          </div>
        </div>
      </div>

      <div className="r-scores">
        {scores.map((s) => (
          <div key={s.l} className="r-score">
            <div className="r-score-value" style={{ color: s.c }}>{s.v}%</div>
            <div className="r-score-label">{s.l}</div>
          </div>
        ))}
      </div>

      <div className="g2">
        <div className="card">
          <div className="card-header"><span className="card-title">AI feedback</span></div>
          {generateFeedback(r).map((f, i) => (
            <div key={i} className="feedback-item"><span>{f.icon}</span>{f.text}</div>
          ))}
        </div>
        <div className="card">
          <div className="card-header"><span className="card-title">Emotion analysis</span></div>
          {EMOS.map(([label, pct, color]) => (
            <div key={label} style={{ marginBottom: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, marginBottom: 3 }}>
                <span>{label}</span><span style={{ color }}>{pct}%</span>
              </div>
              <div className="pbar-wrap">
                <div className="pbar" style={{ width: `${pct}%`, background: color }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
