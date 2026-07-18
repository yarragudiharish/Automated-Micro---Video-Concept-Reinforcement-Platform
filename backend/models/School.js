const mongoose = require('mongoose');

const schoolSchema = new mongoose.Schema({
  name: { type: String, required: true },
  district: { type: String, required: true },
  mandal: { type: String, required: true },
  location: { type: String, required: true },
  diseCode: { type: String, required: true, unique: true },
  type: { type: String, default: 'Government' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('School', schoolSchema);
