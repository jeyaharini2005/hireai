const router = require('express').Router();
const auth = require('../middleware/auth');
const Interview = require('../models/Interview');
const Candidate = require('../models/Candidate');
const { generateInterviewQuestions } = require('../utils/openai');

const FALLBACK_QUESTIONS = {
  default: [
    { q: 'Explain the difference between server-side and client-side rendering. When would you choose each?', topic: 'Web Architecture', diff: 'Medium' },
    { q: 'How does the event loop work? Explain with an async/await example.', topic: 'Runtime', diff: 'Medium' },
    { q: 'Design a REST API for a task management app. Define endpoints, HTTP methods, and response formats.', topic: 'API Design', diff: 'Medium' },
    { q: 'What is the Virtual DOM and how does reconciliation work?', topic: 'React', diff: 'Easy' },
    { q: 'Explain database indexing. How would you optimise a slow SQL query?', topic: 'Databases', diff: 'Hard' },
    { q: 'How would you implement JWT authentication? What are its security considerations?', topic: 'Security', diff: 'Medium' },
    { q: 'Describe a challenging project you worked on. What was your approach?', topic: 'Experience', diff: 'Medium' },
  ],
};

// POST /api/interviews/generate
router.post('/generate', auth, async (req, res) => {
  const { role, count = 5, difficulty = 'Medium', skills = '' } = req.body;
  if (!role) return res.status(400).json({ message: 'Role is required.' });

  let questions;
  try {
    questions = await generateInterviewQuestions({ role, count, difficulty, skills });
  } catch (aiErr) {
    console.warn('OpenAI unavailable, using fallback questions:', aiErr.message);
    const pool = FALLBACK_QUESTIONS.default.slice();
    questions = pool.sort(() => Math.random() - 0.5).slice(0, count);
  }

  const interview = await Interview.create({
    candidateId: req.user._id,
    jobRole: role,
    questions,
  });

  res.json({ interviewId: interview._id, questions });
});

// GET /api/interviews/mine
router.get('/mine', auth, async (req, res) => {
  const list = await Interview.find({ candidateId: req.user._id }).sort({ createdAt: -1 });
  res.json(list);
});

// POST /api/interviews/:id/submit
router.post('/:id/submit', auth, async (req, res) => {
  const { answers, scores } = req.body;
  const interview = await Interview.findOne({ _id: req.params.id, candidateId: req.user._id });
  if (!interview) return res.status(404).json({ message: 'Interview not found.' });

  interview.answers = answers || {};
  interview.submitted = true;
  interview.overallScore = scores.overall;
  interview.scores = scores;
  await interview.save();

  // Upsert candidate record for recruiter view
  await Candidate.findOneAndUpdate(
    { userId: req.user._id },
    {
      userId: req.user._id,
      name: req.user.name,
      role: interview.jobRole,
      resumeScore: scores.resumeScore || 0,
      codingScore: scores.codingScore || 0,
      interviewScore: scores.technical || 0,
      overallScore: scores.overall || 0,
      status: 'pending',
    },
    { upsert: true, new: true }
  );

  res.json({ message: 'Interview submitted.' });
});

module.exports = router;
