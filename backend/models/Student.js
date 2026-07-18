const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const studentSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, unique: true, lowercase: true },
  email: { type: String, trim: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  grade: {
    type: String,
    enum: ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10', ''],
    default: ''
  },
  school: { type: mongoose.Schema.Types.ObjectId, ref: 'School' },
  district: { type: String },
  mandal: { type: String },
  createdAt: { type: Date, default: Date.now }
});

studentSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

studentSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('Student', studentSchema);
