const express = require('express');
const jwt = require('jsonwebtoken');
const Teacher = require('../models/Teacher');
const Student = require('../models/Student');

const router = express.Router();

const generateToken = (id, role, grade = '') => {
  return jwt.sign({ id, role, grade }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d'
  });
};

// ─── Teacher Auth ──────────────────────────────────────────────────────────────

// POST /api/auth/teacher/register
router.post('/teacher/register', async (req, res) => {
  try {
    const { name, email, password, subject, school, district, mandal } = req.body;

    if (!name || !email || !password || !subject || !school || !district || !mandal) {
      return res.status(400).json({ success: false, message: 'All fields, including School, District, and Mandal, are required' });
    }

    const emailClean = email.trim().toLowerCase();

    const existing = await Teacher.findOne({ email: emailClean });
    if (existing) return res.status(409).json({ success: false, message: 'Email already registered' });

    const teacher = await Teacher.create({ 
      name, 
      email: emailClean, 
      password, 
      subject, 
      school, 
      district,
      mandal
    });
    const token = generateToken(teacher._id, 'teacher');

    res.status(201).json({
      success: true,
      message: 'Teacher registered successfully',
      token,
      user: { 
        id: teacher._id, 
        name: teacher.name, 
        email: teacher.email, 
        subject: teacher.subject, 
        school: teacher.school,
        district: teacher.district,
        mandal: teacher.mandal,
        role: 'teacher' 
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/teacher/login
router.post('/teacher/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password required' });
    }

    const emailClean = email.trim().toLowerCase();

    // Use regex to allow login even if the database has trailing/leading spaces from previous bugs
    const teacher = await Teacher.findOne({ 
      email: { $regex: new RegExp('^\\s*' + emailClean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$', 'i') } 
    });
    if (!teacher) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const isMatch = await teacher.comparePassword(password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const token = generateToken(teacher._id, 'teacher');

    res.json({
      success: true,
      token,
      user: { 
        id: teacher._id, 
        name: teacher.name, 
        email: teacher.email, 
        subject: teacher.subject, 
        school: teacher.school,
        district: teacher.district,
        mandal: teacher.mandal,
        role: 'teacher' 
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── Student Auth ──────────────────────────────────────────────────────────────

// POST /api/auth/student/register
router.post('/student/register', async (req, res) => {
  try {
    const { name, email, password, grade, school, district, mandal } = req.body;

    if (!name || !password || !school || !district || !mandal) {
      return res.status(400).json({ success: false, message: 'Name, password, School, District, and Mandal are required' });
    }

    const nameClean = name.trim().toLowerCase();
    const existing = await Student.findOne({ name: nameClean });
    if (existing) return res.status(409).json({ success: false, message: 'Name already registered' });

    // Use provided email, or default to name@school.edu
    const studentEmail = email ? email.trim().toLowerCase() : `${nameClean}@school.edu`;

    const student = await Student.create({
      name: nameClean,
      email: studentEmail,
      password,
      grade: grade || '',
      school,
      district,
      mandal
    });
    const token = generateToken(student._id, 'student', student.grade);

    res.status(201).json({
      success: true,
      message: 'Student registered successfully',
      token,
      user: { 
        id: student._id, 
        name: student.name, 
        email: student.email, 
        grade: student.grade, 
        school: student.school,
        district: student.district,
        mandal: student.mandal,
        role: 'student' 
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/auth/student/login
router.post('/student/login', async (req, res) => {
  try {
    const { name, password } = req.body;

    if (!name || !password) {
      return res.status(400).json({ success: false, message: 'Name and password required' });
    }

    const nameClean = name.trim().toLowerCase();
    
    const student = await Student.findOne({ name: nameClean });
    if (!student) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const isMatch = await student.comparePassword(password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });

    const token = generateToken(student._id, 'student', student.grade);

    res.json({
      success: true,
      token,
      user: { 
        id: student._id, 
        name: student.name, 
        email: student.email, 
        grade: student.grade, 
        school: student.school,
        district: student.district,
        mandal: student.mandal,
        role: 'student' 
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
