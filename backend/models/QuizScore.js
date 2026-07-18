const mongoose = require('mongoose');

const quizScoreSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  video: { type: mongoose.Schema.Types.ObjectId, ref: 'Video', required: true },
  score: { type: Number, required: true },       // number correct
  total: { type: Number, required: true },       // total questions
  percentage: { type: Number, required: true },  // 0-100
  takenAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('QuizScore', quizScoreSchema);
