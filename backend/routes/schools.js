const express = require('express');
const router = express.Router();
const School = require('../models/School');
const Faculty = require('../models/Faculty');
const Teacher = require('../models/Teacher');
const { protect, studentOnly, teacherOnly } = require('../middleware/auth');

const DISTRICTS = [
  'Alluri Sitharama Raju (ASR)',
  'Anakapalli',
  'Anantapur',
  'Annamayya',
  'Bapatla',
  'Chittoor',
  'Dr. B.R. Ambedkar Konaseema',
  'East Godavari',
  'Eluru',
  'Guntur',
  'Kakinada',
  'Krishna',
  'Kurnool',
  'Nandyal',
  'NTR (Vijayawada)',
  'Palnadu',
  'Parvathipuram Manyam',
  'Prakasam',
  'SPSR Nellore',
  'Srikakulam',
  'Sri Sathya Sai',
  'Tirupati',
  'Visakhapatnam',
  'Vizianagaram',
  'West Godavari',
  'YSR Kadapa'
];

const Student = require('../models/Student');
const Activity = require('../models/Activity');
const Assignment = require('../models/Assignment');

// GET /api/schools/districts
router.get('/districts', async (req, res) => {
  try {
    const districts = await School.distinct('district');
    res.json({ success: true, districts: districts.sort() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/schools/mandals?district=...
router.get('/mandals', async (req, res) => {
  try {
    const { district } = req.query;
    if (!district) {
      return res.status(400).json({ success: false, message: 'District parameter is required' });
    }
    const mandals = await School.distinct('mandal', { district });
    res.json({ success: true, mandals: mandals.sort() });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/schools/by-district?district=...
router.get('/by-district', async (req, res) => {
  try {
    const { district } = req.query;
    if (!district) {
      return res.status(400).json({ success: false, message: 'District parameter is required' });
    }
    const schools = await School.find({ district }).sort({ name: 1 });
    res.json({ success: true, schools });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/schools/by-filter?district=...&mandal=...
router.get('/by-filter', async (req, res) => {
  try {
    const { district, mandal } = req.query;
    if (!district || !mandal) {
      return res.status(400).json({ success: false, message: 'District and Mandal parameters are required' });
    }
    const schools = await School.find({ district, mandal }).sort({ name: 1 });
    res.json({ success: true, schools });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/schools/faculty-search?schoolId=...&subject=...
router.get('/faculty-search', async (req, res) => {
  try {
    const { schoolId, subject } = req.query;
    if (!schoolId || !subject) {
      return res.status(400).json({ success: false, message: 'schoolId and subject are required' });
    }

    const school = await School.findById(schoolId);
    if (!school) {
      return res.status(404).json({ success: false, message: 'School not found' });
    }

    const faculty = await Faculty.findOne({ school: schoolId, subject });
    if (!faculty) {
      return res.status(404).json({ 
        success: false, 
        message: `No designated AP Government Faculty found for ${subject} in this school.` 
      });
    }

    // High security aggregation: calculate active learning stats for this school
    const studentsInSchool = await Student.find({ school: schoolId }).select('_id');
    const studentIds = studentsInSchool.map(s => s._id);

    const [totalVideosWatched, totalVideosCompleted, activeAssignments] = await Promise.all([
      Activity.countDocuments({ student: { $in: studentIds } }),
      Activity.countDocuments({ student: { $in: studentIds }, completed: true }),
      Assignment.countDocuments({ subject }) // active assignments for this subject
    ]);

    res.json({
      success: true,
      schoolName: school.name,
      district: school.district,
      location: school.location,
      diseCode: school.diseCode,
      facultyName: faculty.name,
      qualification: faculty.qualification,
      email: faculty.email,
      joiningYear: faculty.joiningYear,
      activity: {
        totalStudents: studentIds.length,
        videosWatched: totalVideosWatched,
        videosCompleted: totalVideosCompleted,
        activeAssignments
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/schools/my-school-teachers (protect, studentOnly)
router.get('/my-school-teachers', protect, studentOnly, async (req, res) => {
  try {
    const student = await Student.findById(req.user.id).select('school');
    if (!student || !student.school) {
      return res.json({ success: true, teachers: [] });
    }
    const teachers = await Teacher.find({ school: student.school }).select('name email subject');
    res.json({ success: true, teachers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/schools/students-by-class?schoolId=...&grade=... (teacher only, own school)
router.get('/students-by-class', protect, teacherOnly, async (req, res) => {
  try {
    const { schoolId, grade } = req.query;
    if (!schoolId || !grade) {
      return res.status(400).json({ success: false, message: 'schoolId and grade are required' });
    }

    // High-security: teacher must belong to the exact same school
    const teacher = await Teacher.findById(req.user.id).select('school');
    if (!teacher || !teacher.school || teacher.school.toString() !== schoolId) {
      return res.status(403).json({
        success: false,
        message: 'Security Alert: You can only view students from your own registered school.'
      });
    }

    const school = await School.findById(schoolId).select('name district location');
    if (!school) return res.status(404).json({ success: false, message: 'School not found' });

    const students = await Student.find({ school: schoolId, grade })
      .select('name grade email createdAt')
      .sort({ name: 1 });

    res.json({
      success: true,
      school: school.name,
      district: school.district,
      location: school.location,
      grade,
      totalStudents: students.length,
      students
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
