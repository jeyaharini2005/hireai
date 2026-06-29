const router = require('express').Router();
const auth = require('../middleware/auth');
const Candidate = require('../models/Candidate');

// GET /api/candidates  (recruiter only)
router.get('/', auth, async (req, res) => {
  if (req.user.role !== 'recruiter') return res.status(403).json({ message: 'Recruiters only.' });
  const list = await Candidate.find().sort({ createdAt: -1 });
  res.json(list);
});

// PATCH /api/candidates/:id/status
router.patch('/:id/status', auth, async (req, res) => {
  if (req.user.role !== 'recruiter') return res.status(403).json({ message: 'Recruiters only.' });
  const { status } = req.body;
  if (!['pending', 'shortlisted', 'rejected'].includes(status)) {
    return res.status(400).json({ message: 'Invalid status.' });
  }
  const candidate = await Candidate.findByIdAndUpdate(req.params.id, { status }, { new: true });
  if (!candidate) return res.status(404).json({ message: 'Candidate not found.' });
  res.json(candidate);
});

module.exports = router;
