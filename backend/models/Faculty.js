const mongoose = require('mongoose');

const facultySchema = new mongoose.Schema({
  name: { type: String, required: true },
  subject: { 
    type: String, 
    enum: ['Mathematics', 'Physical Science', 'Biological Science', 'Social Studies'], 
    required: true 
  },
  school: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
  email: { type: String, lowercase: true, trim: true },
  qualification: { type: String, default: 'B.Ed, M.Sc' },
  joiningYear: { type: Number, default: 2018 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Faculty', facultySchema);
