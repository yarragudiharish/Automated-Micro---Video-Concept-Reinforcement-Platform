const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  video: { type: mongoose.Schema.Types.ObjectId, ref: 'Video', required: true },
  subject: { type: String, required: true },
  watchedAt: { type: Date, default: Date.now },
  watchDuration: { type: Number, default: 0 }, // seconds watched
  completed: { type: Boolean, default: false }
});

// Ensure one activity record per student per video (upsert pattern)
activitySchema.index({ student: 1, video: 1 }, { unique: true });

module.exports = mongoose.model('Activity', activitySchema);
