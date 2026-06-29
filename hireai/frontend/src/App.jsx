import React, { useState, createContext, useContext, useCallback } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import AuthPage from './pages/AuthPage.jsx';
import DashboardCandidate from './pages/DashboardCandidate.jsx';
import DashboardRecruiter from './pages/DashboardRecruiter.jsx';
import ResumePage from './pages/ResumePage.jsx';
import InterviewPage from './pages/InterviewPage.jsx';
import CodingPage from './pages/CodingPage.jsx';
import ResultsPage from './pages/ResultsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';
import AppShell from './components/AppShell.jsx';
import Toast from './components/Toast.jsx';

/* ─── Global state context ─────────────────────────────────── */
export const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

export default function App() {
  const [user, setUser] = useState(null);
  const [toast, setToast] = useState({ msg: '', show: false });
  const [results, setResults] = useState(null);
  const [settings, setSettings] = useState({ model: 'gpt-4o', dur: 45, qCount: 5, codingCount: 2 });

  const showToast = useCallback((msg) => {
    setToast({ msg, show: true });
    setTimeout(() => setToast((t) => ({ ...t, show: false })), 2800);
  }, []);

  const logout = () => setUser(null);

  const ctx = { user, setUser, showToast, results, setResults, settings, setSettings, logout };

  return (
    <AppContext.Provider value={ctx}>
      {!user ? (
        <AuthPage />
      ) : (
        <AppShell>
          <Routes>
            {user.role === 'recruiter' ? (
              <>
                <Route path="/" element={<DashboardRecruiter />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </>
            ) : (
              <>
                <Route path="/" element={<DashboardCandidate />} />
                <Route path="/resume" element={<ResumePage />} />
                <Route path="/interview" element={<InterviewPage />} />
                <Route path="/coding" element={<CodingPage />} />
                <Route path="/results" element={<ResultsPage />} />
                <Route path="/settings" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </>
            )}
          </Routes>
        </AppShell>
      )}
      <Toast msg={toast.msg} show={toast.show} />
    </AppContext.Provider>
  );
}
