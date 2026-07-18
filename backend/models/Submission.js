const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  assignment: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'Student', required: true },
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'Teacher', required: true },
  documentUrl: { type: String, required: true }, // The filename in the uploads folder
  fileName: { type: String, required: true }, // Original file name
  status: { type: String, enum: ['pending', 'graded'], default: 'pending' },
  marks: { type: Number, default: 0 },
  feedback: { type: String, default: '' },
  submittedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Submission', submissionSchema);
