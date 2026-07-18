const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const teacherSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  subject: { type: String, enum: ['Mathematics', 'Physical Science', 'Biological Science', 'Social Studies'], required: true },
  school: { type: mongoose.Schema.Types.ObjectId, ref: 'School', required: true },
  district: { type: String, required: true },
  mandal: { type: String },
  createdAt: { type: Date, default: Date.now }
});

teacherSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

teacherSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('Teacher', teacherSchema);
