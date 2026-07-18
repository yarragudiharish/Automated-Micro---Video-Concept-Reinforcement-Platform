const jwt = require('jsonwebtoken');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authorized, no token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;

    if (decoded.role === 'teacher') {
      const teacher = await Teacher.findById(decoded.id).select('-password');
      if (!teacher) return res.status(401).json({ success: false, message: 'Teacher not found' });
      req.teacher = teacher;
    } else if (decoded.role === 'student') {
      const student = await Student.findById(decoded.id).select('-password');
      if (!student) return res.status(401).json({ success: false, message: 'Student not found' });
      req.student = student;
      req.user.grade = student.grade || '';   // always fresh from DB
    }

    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Token invalid or expired' });
  }
};

const teacherOnly = (req, res, next) => {
  if (req.user && req.user.role === 'teacher') return next();
  return res.status(403).json({ success: false, message: 'Access denied: Teachers only' });
};

const studentOnly = (req, res, next) => {
  if (req.user && req.user.role === 'student') return next();
  return res.status(403).json({ success: false, message: 'Access denied: Students only' });
};

module.exports = { protect, teacherOnly, studentOnly };
