const mongoose = require('mongoose');

const videoSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  subject: {
    type: String,
    enum: ['Mathematics', 'Physical Science', 'Biological Science', 'Social Studies'],
    required: true
  },
  concept: { type: String, required: true, trim: true },
  content: { type: String, required: true },  // text content uploaded by teacher
  videoUrl: { type: String, default: '' },     // simulated video URL / file path
  thumbnailUrl: { type: String, default: '' },
  duration: { type: Number, default: 0 },      // in seconds
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
  language: { type: String, enum: ['en', 'hi', 'te'], default: 'en' },
  tags: [{ type: String }],
  quizData: { type: Array, default: [] }, // Instant AI Quiz pre-generated store
  isProcessed: { type: Boolean, default: false },
  isPublished: { type: Boolean, default: false }, // draft vs published
  targetClasses: [{ type: String }],   // e.g. ['Class 6','Class 7'] — empty = all classes
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

videoSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

module.exports = mongoose.model('Video', videoSchema);
