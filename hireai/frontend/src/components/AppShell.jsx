import React from 'react';
import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { useApp } from '../App.jsx';

const CANDIDATE_NAV = [
  { icon: '🏠', label: 'Dashboard', to: '/' },
  { icon: '📄', label: 'Resume', to: '/resume' },
  { icon: '🎤', label: 'Interview', to: '/interview' },
  { icon: '💻', label: 'Coding test', to: '/coding' },
  { icon: '📊', label: 'Results', to: '/results' },
  { icon: '⚙️', label: 'Settings', to: '/settings' },
];

const RECRUITER_NAV = [
  { icon: '🏠', label: 'Dashboard', to: '/' },
  { icon: '⚙️', label: 'Settings', to: '/settings' },
];

const PAGE_TITLES = {
  '/': 'Dashboard',
  '/resume': 'Resume upload',
  '/interview': 'Interview room',
  '/coding': 'Coding test',
  '/results': 'My results',
  '/settings': 'Settings',
};

function initials(name = '') {
  return name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);
}

export default function AppShell({ children }) {
  const { user, logout } = useApp();
  const navigate = useNavigate();
  const location = useLocation();
  const nav = user.role === 'recruiter' ? RECRUITER_NAV : CANDIDATE_NAV;
  const pageTitle = PAGE_TITLES[location.pathname] || 'HireAI';

  return (
    <div className="app">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">AI</div>
          <span className="sidebar-logo-text">HireAI</span>
        </div>
        <nav className="sidebar-nav">
          <div className="nav-section-label">Menu</div>
          {nav.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="sidebar-user">
            <div className="user-avatar">{initials(user.name)}</div>
            <div>
              <div className="user-name">{user.name}</div>
              <div className="user-role">{user.role === 'recruiter' ? 'Recruiter' : 'Candidate'}</div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="main">
        <header className="topbar">
          <div className="topbar-left">
            <span className="page-title">{pageTitle}</span>
          </div>
          <div className="topbar-right">
            <button className="btn btn-sm" onClick={() => navigate('/settings')}>Settings</button>
            <button className="btn btn-sm btn-danger" onClick={logout}>Sign out</button>
          </div>
        </header>
        <div className="content">{children}</div>
      </div>
    </div>
  );
}
