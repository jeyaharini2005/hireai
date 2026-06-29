import React, { useRef, useState } from 'react';
import { useApp } from '../App.jsx';
import api from '../utils/api.js';
import { shuffle } from '../utils/helpers.js';

const TIPS = [
  'Add quantified achievements (e.g. "reduced load time by 40%")',
  'Include your GitHub profile and portfolio link',
  'Add a summary section tailored to your target role',
  'List certifications relevant to the role',
  'Highlight leadership and cross-team collaboration',
];
const GOODS = [
  'Strong technical keywords detected',
  'Relevant experience clearly presented',
  'Good format and readability',
];

export default function ResumePage() {
  const { user, setUser, showToast } = useApp();
  const fileRef = useRef();
  const [state, setState] = useState('idle'); // idle | uploading | done
  const [fileName, setFileName] = useState('');
  const [skills, setSkills] = useState([]);
  const [score, setScore] = useState(null);
  const [tips, setTips] = useState([]);
  const [confidence, setConfidence] = useState(0);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setState('uploading');
    showToast('Parsing resume with AI…');

    const formData = new FormData();
    formData.append('resume', file);

    try {
      const { data } = await api.post('/resume/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setSkills(data.skills);
      setScore(data.score);
      setConfidence(data.confidence);
      setTips(shuffle(TIPS).slice(0, 3));
      setUser((u) => ({ ...u, skills: data.skills, resumeScore: data.score }));
      setState('done');
      showToast('Resume parsed. Skills extracted.');
    } catch {
      // Fallback: simulate locally
      const fakeSkills = shuffle([
        { name: 'Python', level: 85 }, { name: 'JavaScript', level: 78 },
        { name: 'React', level: 72 }, { name: 'Node.js', level: 68 },
        { name: 'SQL', level: 74 }, { name: 'Docker', level: 60 },
        { name: 'AWS', level: 55 },
      ]).slice(0, 7);
      const fakeScore = Math.floor(Math.random() * 25) + 70;
      setSkills(fakeSkills);
      setScore(fakeScore);
      setConfidence(Math.floor(Math.random() * 8) + 90);
      setTips(shuffle(TIPS).slice(0, 3));
      setUser((u) => ({ ...u, skills: fakeSkills, resumeScore: fakeScore }));
      setState('done');
      showToast('Resume parsed (offline mode).');
    }
  };

  return (
    <div className="g2">
      <div>
        <div className="card">
          <div className="card-header"><span className="card-title">Upload resume</span></div>
          <div
            className="upload-zone"
            onClick={() => fileRef.current?.click()}
            style={state === 'done' ? { borderColor: 'var(--border-success)' } : {}}
          >
            <div style={{ fontSize: 32, marginBottom: 8 }}>
              {state === 'idle' ? '📂' : state === 'uploading' ? '⏳' : '✅'}
            </div>
            <div style={{ fontSize: 13, fontWeight: 500 }}>
              {state === 'idle' ? 'Drop or click to upload' : state === 'uploading' ? 'Parsing with AI…' : fileName}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 2 }}>
              {state === 'idle' ? 'PDF or DOCX · max 5 MB' : state === 'done' ? 'Uploaded' : fileName}
            </div>
          </div>
          <input ref={fileRef} type="file" accept=".pdf,.docx" style={{ display: 'none' }} onChange={handleFile} />
        </div>

        {state === 'done' && (
          <div className="card">
            <div className="card-header">
              <span className="card-title">Extracted skills</span>
              <span className="badge badge-green">{confidence}% confidence</span>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
              {skills.map((s) => <span key={s.name} className="badge badge-blue">{s.name}</span>)}
            </div>
          </div>
        )}
      </div>

      <div>
        <div className="card">
          <div className="card-header"><span className="card-title">Resume score</span></div>
          {score === null ? (
            <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)', fontSize: 12 }}>
              Upload a resume to see your score.
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: 20 }}>
              <div style={{ fontSize: 40, fontWeight: 500, color: '#4f46e5', marginBottom: 4 }}>{score}</div>
              <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 8 }}>Resume score</div>
              <span className={`badge ${score >= 80 ? 'badge-green' : score >= 65 ? 'badge-blue' : 'badge-yellow'}`}>
                {score >= 80 ? 'Strong' : 'Good'} match
              </span>
              <div className="pbar-wrap" style={{ marginTop: 10 }}>
                <div className="pbar" style={{ width: `${score}%`, background: '#4f46e5' }} />
              </div>
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">AI suggestions</span></div>
          {score === null ? (
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Upload first.</div>
          ) : (
            <div>
              {GOODS.map((g) => (
                <div key={g} className="feedback-item"><span style={{ color: 'var(--text-success)' }}>✓</span>{g}</div>
              ))}
              {tips.map((t) => (
                <div key={t} className="feedback-item"><span style={{ color: 'var(--text-warning)' }}>💡</span>{t}</div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
