require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const mongoose = require('mongoose');
const path = require('path');

const authRoutes = require('./routes/auth');
const interviewRoutes = require('./routes/interviews');
const resumeRoutes = require('./routes/resume');
const candidateRoutes = require('./routes/candidates');

const app = express();

/* ─── Security middleware ────────────────────────────────────── */
app.use(helmet());
app.use(cors({ origin: process.env.NODE_ENV === 'production' ? false : '*' }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
app.use('/api/', limiter);

/* ─── Routes ─────────────────────────────────────────────────── */
app.use('/api/auth', authRoutes);
app.use('/api/interviews', interviewRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/candidates', candidateRoutes);

/* ─── Serve frontend in production ───────────────────────────── */
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, '../frontend/dist')));
  app.get('*', (_, res) => res.sendFile(path.join(__dirname, '../frontend/dist/index.html')));
}

/* ─── Error handler ─────────────────────────────────────────── */
app.use((err, _req, res, _next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ message: err.message || 'Internal server error' });
});

/* ─── Start ─────────────────────────────────────────────────── */
const PORT = process.env.PORT || 3001;

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log('✅ MongoDB connected');
    app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
    console.log('ℹ️  Start MongoDB or set MONGODB_URI in .env');
    process.exit(1);
  });
