const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  q: String,
  topic: String,
  diff: String,
}, { _id: false });

const interviewSchema = new mongoose.Schema({
  candidateId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  jobRole: { type: String, required: true },
  questions: [questionSchema],
  answers: { type: Map, of: String, default: {} },
  submitted: { type: Boolean, default: false },
  overallScore: { type: Number, default: 0 },
  scores: {
    technical: Number,
    communication: Number,
    confidence: Number,
    codingScore: Number,
    resumeScore: Number,
  },
}, { timestamps: true });

module.exports = mongoose.model('Interview', interviewSchema);
