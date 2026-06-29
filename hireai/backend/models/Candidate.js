const mongoose = require('mongoose');

const candidateSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  name: String,
  role: String,
  resumeScore: { type: Number, default: 0 },
  codingScore: { type: Number, default: 0 },
  interviewScore: { type: Number, default: 0 },
  overallScore: { type: Number, default: 0 },
  status: { type: String, enum: ['pending', 'shortlisted', 'rejected'], default: 'pending' },
}, { timestamps: true });

module.exports = mongoose.model('Candidate', candidateSchema);
