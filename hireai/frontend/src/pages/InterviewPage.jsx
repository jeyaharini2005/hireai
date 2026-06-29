import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../App.jsx';
import api from '../utils/api.js';

const EMOTIONS = ['😊 Confident', '😐 Neutral', '🤔 Thinking', '💪 Focused', '😊 Happy'];

export default function InterviewPage() {
  const { user, showToast, setResults, settings } = useApp();
  const navigate = useNavigate();
  const [phase, setPhase] = useState('setup'); // setup | room
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({ role: '', count: '5', diff: 'Medium', skills: '' });

  const [questions, setQuestions] = useState([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(false);
  const [emo, setEmo] = useState('😊 Confident');
  const [timeLeft, setTimeLeft] = useState(settings.dur * 60);
  const [interviewId, setInterviewId] = useState(null);

  const timerRef = useRef(null);
  const emoRef = useRef(null);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const generateQuestions = async () => {
    if (!form.role.trim()) { setError('Enter a job role.'); return; }
    setError(''); setLoading(true);
    try {
      const { data } = await api.post('/interviews/generate', {
        role: form.role, count: parseInt(form.count), difficulty: form.diff, skills: form.skills,
      });
      setQuestions(data.questions);
      setInterviewId(data.interviewId);
      setAnswers({});
      setCurrent(0);
      setTimeLeft(settings.dur * 60);
      setPhase('room');
      showToast('Questions generated! Interview started.');
      startTimer(settings.dur * 60);
      startEmo();
    } catch {
      showToast('AI unavailable — using offline question bank.');
      // Offline fallback
      const offline = buildOfflineQuestions(form.role, parseInt(form.count), form.diff);
      setQuestions(offline);
      setAnswers({});
      setCurrent(0);
      setTimeLeft(settings.dur * 60);
      setPhase('room');
      startTimer(settings.dur * 60);
      startEmo();
    } finally { setLoading(false); }
  };

  const startTimer = useCallback((secs) => {
    clearInterval(timerRef.current);
    let s = secs;
    timerRef.current = setInterval(() => {
      s--;
      setTimeLeft(s);
      if (s <= 0) { clearInterval(timerRef.current); handleSubmit(); }
    }, 1000);
  }, []); // eslint-disable-line

  const startEmo = () => {
    clearInterval(emoRef.current);
    emoRef.current = setInterval(() => setEmo(EMOTIONS[Math.floor(Math.random() * EMOTIONS.length)]), 5000);
  };

  useEffect(() => () => { clearInterval(timerRef.current); clearInterval(emoRef.current); }, []);

  const saveAns = () => {
    const val = document.getElementById('ans-input')?.value?.trim();
    if (val) setAnswers((a) => ({ ...a, [current]: val }));
  };
  const jumpQ = (i) => { saveAns(); setCurrent(i); };
  const nextQ = () => { saveAns(); if (current < questions.length - 1) setCurrent((c) => c + 1); else showToast('Last question — click Submit.'); };
  const prevQ = () => { saveAns(); if (current > 0) setCurrent((c) => c - 1); };

  const handleSubmit = async () => {
    saveAns();
    clearInterval(timerRef.current);
    clearInterval(emoRef.current);
    const answered = Object.keys(answers).length;
    const techScore = Math.min(100, Math.round(70 + (answered / (questions.length || 1)) * 20 + Math.random() * 10));
    const commScore = Math.round(60 + Math.random() * 30);
    const confScore = Math.round(55 + Math.random() * 35);
    const overall = Math.round((techScore + commScore + confScore) / 3);
    const codingScore = Math.round(60 + Math.random() * 35);
    const resumeScore = user.resumeScore || Math.round(60 + Math.random() * 30);
    const result = { technical: techScore, communication: commScore, confidence: confScore, overall, codingScore, resumeScore, jobRole: form.role, date: new Date().toLocaleDateString() };
    setResults(result);
    try {
      await api.post(`/interviews/${interviewId}/submit`, { answers, scores: result });
    } catch { /* offline */ }
    showToast('Interview submitted! Generating evaluation…');
    setTimeout(() => navigate('/results'), 1200);
  };

  const fmt = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const q = questions[current];
  const wc = (answers[current] || '').match(/\S+/g)?.length || 0;

  if (phase === 'setup') {
    return (
      <div style={{ maxWidth: 480, margin: '0 auto' }}>
        <div className="card">
          <div className="card-header"><span className="card-title">Configure interview</span></div>
          <div className="form-group">
            <label>Job role / domain</label>
            <input value={form.role} onChange={set('role')} placeholder="e.g. Full Stack Developer, Data Scientist…" />
          </div>
          <div className="g2">
            <div className="form-group">
              <label>Number of questions</label>
              <select value={form.count} onChange={set('count')}>
                <option value="3">3 questions</option>
                <option value="5">5 questions</option>
                <option value="7">7 questions</option>
              </select>
            </div>
            <div className="form-group">
              <label>Difficulty</label>
              <select value={form.diff} onChange={set('diff')}>
                {['Easy', 'Medium', 'Hard', 'Mixed'].map((d) => <option key={d}>{d}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label>Your key skills (comma-separated)</label>
            <input value={form.skills} onChange={set('skills')} placeholder="Python, React, SQL, AWS…" />
          </div>
          {error && <div className="err-banner">{error}</div>}
          <button className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: 9 }} onClick={generateQuestions} disabled={loading}>
            {loading && <span className="spinner" />} Generate questions with AI
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
        <span className="badge badge-blue">{form.role}</span>
        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>Question {current + 1} / {questions.length}</span>
        <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
          <button className="btn btn-sm" onClick={prevQ}>← Prev</button>
          <button className="btn btn-sm btn-primary" onClick={nextQ}>Next →</button>
          <button className="btn btn-sm btn-success" onClick={handleSubmit}>Submit all</button>
        </div>
      </div>

      <div className="interview-layout">
        {/* Video box */}
        <div className="vid-box">
          <div className="vid-body">
            <div className="vid-emo">{emo}</div>
            <div className="vid-timer">{fmt(timeLeft)}</div>
            <div className="vid-ph">
              <div style={{ fontSize: 48, marginBottom: 6 }}>{camOn ? '👤' : '🎥'}</div>
              <div style={{ fontSize: 11 }}>{camOn ? 'Camera active — recording' : 'Camera off'}</div>
            </div>
          </div>
          <div className="vid-controls">
            <button className={`ctrl-btn${micOn ? '' : ' off'}`} onClick={() => { setMicOn((v) => !v); showToast(micOn ? 'Mic muted' : 'Mic on'); }}>
              {micOn ? '🎤' : '🔇'}
            </button>
            <button className={`ctrl-btn${camOn ? '' : ' off'}`} onClick={() => { setCamOn((v) => !v); showToast(camOn ? 'Camera off' : 'Camera on'); }}>
              {camOn ? '📹' : '📷'}
            </button>
            <button className="ctrl-btn danger" onClick={handleSubmit}>📵</button>
          </div>
        </div>

        {/* Question panel */}
        <div className="q-panel">
          {q && (
            <div className="q-card">
              <div className="q-number">Question {current + 1} of {questions.length}</div>
              <div className="q-text">{q.q || q.question}</div>
              <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
                <span className="badge badge-blue">{q.topic}</span>
                <span className={`badge ${q.diff === 'Easy' ? 'badge-green' : q.diff === 'Hard' ? 'badge-red' : 'badge-yellow'}`}>{q.diff}</span>
              </div>
              <textarea
                id="ans-input"
                className="ans-area"
                placeholder="Type your answer here…"
                defaultValue={answers[current] || ''}
                key={current}
                onChange={() => { }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
                <button className="btn btn-sm" onClick={() => showToast(getHint())}>💡 Hint</button>
                <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{wc} words</span>
              </div>
            </div>
          )}
          <div className="q-card">
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 6 }}>Progress</div>
            <div className="q-dots">
              {questions.map((_, i) => (
                <div
                  key={i}
                  className={`q-dot${i === current ? ' current' : answers[i] ? ' done' : ''}`}
                  onClick={() => jumpQ(i)}
                >{i + 1}</div>
              ))}
            </div>
            <div style={{ marginTop: 8, fontSize: 11, color: 'var(--text-muted)' }}>Speak clearly and walk through your thinking.</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function getHint() {
  const hints = [
    'Think about time and space complexity.',
    'Consider edge cases: empty input, single element, duplicates.',
    'Walk through your solution with the example step by step.',
    'Start with brute-force, then optimise.',
    'What data structure best fits this problem?',
  ];
  return hints[Math.floor(Math.random() * hints.length)];
}

function buildOfflineQuestions(role, count, diff) {
  const bank = [
    { q: 'Explain the difference between server-side and client-side rendering. When would you choose each?', topic: 'Web Architecture', diff: 'Medium' },
    { q: 'How does the event loop work? Explain with an example involving async/await.', topic: 'Runtime', diff: 'Medium' },
    { q: 'Design a REST API for a task management app. Define endpoints, HTTP methods, and response formats.', topic: 'API Design', diff: 'Medium' },
    { q: 'What is the Virtual DOM and how does reconciliation work?', topic: 'React', diff: 'Easy' },
    { q: 'Explain database indexing. How would you optimise a slow SQL query?', topic: 'Databases', diff: 'Hard' },
    { q: `Describe a challenging project you worked on as a ${role}. What was your approach?`, topic: 'Experience', diff: 'Medium' },
    { q: 'How do you stay current with the latest trends and technologies?', topic: 'Learning', diff: 'Easy' },
  ];
  const filtered = diff === 'Mixed' ? bank : bank.filter((q) => q.diff === diff).concat(bank);
  return filtered.slice(0, count);
}
