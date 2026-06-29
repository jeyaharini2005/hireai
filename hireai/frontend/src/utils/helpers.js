export const initials = (name = '') =>
  name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);

export const uid = () => Math.random().toString(36).substr(2, 9);

export const shuffle = (arr) => arr.slice().sort(() => Math.random() - 0.5);

export const scoreColor = (v) =>
  v >= 80 ? 'var(--text-success)' : v >= 65 ? '#4f46e5' : 'var(--text-warning)';

export const fmtTime = (secs) =>
  `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
