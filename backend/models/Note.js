const mongoose = require('mongoose');

const noteSchema = new mongoose.Schema({
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  video: { type: mongoose.Schema.Types.ObjectId, ref: 'Video', required: true },
  content: { type: String, default: '' },
  updatedAt: { type: Date, default: Date.now }
});

noteSchema.index({ student: 1, video: 1 }, { unique: true });

module.exports = mongoose.model('Note', noteSchema);
