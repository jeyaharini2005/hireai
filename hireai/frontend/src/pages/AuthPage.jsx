import React, { useState } from 'react';
import { useApp } from '../App.jsx';
import api from '../utils/api.js';

export default function AuthPage() {
  const { setUser, showToast } = useApp();
  const [role, setRole] = useState('candidate');
  const [form, setForm] = useState({
    name: 'Alex Johnson',
    email: 'alex@example.com',
    password: 'demo123',
    company: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const switchRole = (r) => {
    setRole(r);
    setForm((f) => ({
      ...f,
      name: r === 'recruiter' ? 'HR Manager' : 'Alex Johnson',
      email: r === 'recruiter' ? 'hr@techcorp.com' : 'alex@example.com',
    }));
  };

  const handleLogin = async () => {
    if (!form.name || !form.email || !form.password) { setError('Fill in all fields.'); return; }
    setLoading(true); setError('');
    try {
      const { data } = await api.post('/auth/login', { email: form.email, password: form.password });
      setUser(data.user);
      localStorage.setItem('token', data.token);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Try creating an account first.');
    } finally { setLoading(false); }
  };

  const handleRegister = async () => {
    if (!form.name || !form.email || !form.password) { setError('Fill in all fields to register.'); return; }
    setLoading(true); setError('');
    try {
      const { data } = await api.post('/auth/register', {
        name: form.name,
        email: form.email,
        password: form.password,
        role,
        company: form.company,
      });
      setUser(data.user);
      localStorage.setItem('token', data.token);
      showToast('Account created!');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <div className="auth-logo">
          <div className="auth-logo-icon">AI</div>
          <h2>HireAI Platform</h2>
          <p>AI-powered technical interviews</p>
        </div>

        {/* Role switcher */}
        <div className="role-switcher">
          {['candidate', 'recruiter'].map((r) => (
            <div
              key={r}
              className={`role-option${role === r ? ' active' : ''}`}
              onClick={() => switchRole(r)}
            >
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </div>
          ))}
        </div>

        <div className="form-group">
          <label>Full name</label>
          <input value={form.name} onChange={set('name')} placeholder="Your full name" />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input type="email" value={form.email} onChange={set('email')} placeholder="you@example.com" />
        </div>
        <div className="form-group">
          <label>Password</label>
          <input type="password" value={form.password} onChange={set('password')} placeholder="••••••••" />
        </div>
        {role === 'recruiter' && (
          <div className="form-group">
            <label>Company name</label>
            <input value={form.company} onChange={set('company')} placeholder="Your company" />
          </div>
        )}

        {error && <div className="err-banner">{error}</div>}

        <button
          className="btn btn-primary"
          style={{ width: '100%', justifyContent: 'center', padding: '9px' }}
          onClick={handleLogin}
          disabled={loading}
        >
          {loading ? <span className="spinner" /> : null} Sign in
        </button>

        <div style={{ textAlign: 'center', marginTop: 10, fontSize: 11, color: 'var(--text-muted)' }}>
          New here? Fill in your name and{' '}
          <span style={{ color: '#4f46e5', cursor: 'pointer' }} onClick={handleRegister}>
            create account
          </span>
        </div>
      </div>
    </div>
  );
}
