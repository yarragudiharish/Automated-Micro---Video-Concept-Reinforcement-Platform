const express = require('express');
const Activity = require('../models/Activity');
const Video = require('../models/Video');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const { protect, teacherOnly, studentOnly } = require('../middleware/auth');

const router = express.Router();

// POST /api/activity/watch - student logs a video watch
router.post('/watch', protect, studentOnly, async (req, res) => {
  try {
    const { videoId, watchDuration, completed } = req.body;

    if (!videoId) return res.status(400).json({ success: false, message: 'videoId is required' });

    const video = await Video.findById(videoId);
    if (!video) return res.status(404).json({ success: false, message: 'Video not found' });

    // Upsert activity record
    const activity = await Activity.findOneAndUpdate(
      { student: req.user.id, video: videoId },
      {
        student: req.user.id,
        video: videoId,
        subject: video.subject,
        watchedAt: new Date(),
        watchDuration: watchDuration || 0,
        completed: completed || false
      },
      { upsert: true, new: true }
    );

    res.json({ success: true, message: 'Activity logged', activity });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/activity/my - student sees their own watch history
router.get('/my', protect, studentOnly, async (req, res) => {
  try {
    const activities = await Activity.find({ student: req.user.id })
      .populate('video', 'title subject concept duration')
      .sort({ watchedAt: -1 });

    res.json({ success: true, activities });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/activity/all - teacher sees all student activity
router.get('/all', protect, teacherOnly, async (req, res) => {
  try {
    const { subject } = req.query;
    const filter = {};
    if (subject) filter.subject = subject;

    const activities = await Activity.find(filter)
      .populate('student', 'name email grade')
      .populate('video', 'title subject concept duration uploadedBy')
      .sort({ watchedAt: -1 });

    res.json({ success: true, activities });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/activity/stats - teacher gets summary stats
router.get('/stats', protect, teacherOnly, async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.user.id).select('school');
    if (!teacher || !teacher.school) {
      return res.json({
        success: true,
        stats: { totalStudents: 0, totalWatches: 0, completedWatches: 0, bySubject: [] },
        recentActivity: []
      });
    }

    // High security filter: only count students from the same school
    const schoolStudents = await Student.find({ school: teacher.school }).select('_id');
    const studentIds = schoolStudents.map(s => s._id);

    const totalStudents = studentIds.length;
    const totalWatches = await Activity.countDocuments({ student: { $in: studentIds } });
    const completedWatches = await Activity.countDocuments({ student: { $in: studentIds }, completed: true });

    const bySubject = await Activity.aggregate([
      { $match: { student: { $in: studentIds } } },
      { $group: { _id: '$subject', count: { $sum: 1 } } }
    ]);

    const recentActivity = await Activity.find({ student: { $in: studentIds } })
      .populate('student', 'name email')
      .populate('video', 'title subject concept')
      .sort({ watchedAt: -1 })
      .limit(10);

    res.json({
      success: true,
      stats: { totalStudents, totalWatches, completedWatches, bySubject },
      recentActivity
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/activity/video/:videoId - who watched a specific video (filtered by school)
router.get('/video/:videoId', protect, teacherOnly, async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.user.id).select('school');
    if (!teacher || !teacher.school) {
      return res.json({ success: true, activities: [] });
    }

    const schoolStudents = await Student.find({ school: teacher.school }).select('_id');
    const studentIds = schoolStudents.map(s => s._id);

    const activities = await Activity.find({ 
      video: req.params.videoId,
      student: { $in: studentIds }
    })
      .populate('student', 'name email grade')
      .sort({ watchedAt: -1 });

    res.json({ success: true, activities });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/activity/leaderboard - all students sorted by score
router.get('/leaderboard', protect, async (req, res) => {
  try {
    const leaderData = await Activity.aggregate([
      {
        $group: {
          _id: '$student',
          videosWatched: { $sum: 1 },
          completedWatches: { $sum: { $cond: ['$completed', 1, 0] } }
        }
      },
      {
        $lookup: {
          from: 'students', // must match mongo collection name
          localField: '_id',
          foreignField: '_id',
          as: 'studentInfo'
        }
      },
      { $unwind: '$studentInfo' },
      {
        $project: {
          name: '$studentInfo.name',
          grade: '$studentInfo.grade',
          score: { $add: [{ $multiply: ['$completedWatches', 15] }, { $multiply: ['$videosWatched', 5] }] }
        }
      },
      { $sort: { score: -1 } },
      { $limit: 20 }
    ]);

    res.json({ success: true, leaderboard: leaderData });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
