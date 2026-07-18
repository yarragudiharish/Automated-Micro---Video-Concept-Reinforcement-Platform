const express = require('express');
const router = express.Router();
const QuizScore = require('../models/QuizScore');
const Note = require('../models/Note');
const Activity = require('../models/Activity');
const Submission = require('../models/Submission');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const { protect, teacherOnly, studentOnly } = require('../middleware/auth');

// ─── Quiz Scores ──────────────────────────────────────────────────────────────

// POST /api/progress/quiz-score  – save a student's quiz result
router.post('/quiz-score', protect, studentOnly, async (req, res) => {
  try {
    const { videoId, score, total } = req.body;
    const percentage = Math.round((score / total) * 100);
    const qs = await QuizScore.create({
      student: req.user.id,
      video: videoId,
      score,
      total,
      percentage
    });
    res.status(201).json({ success: true, quizScore: qs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/progress/quiz-scores/:videoId  – student's own scores for a video
router.get('/quiz-scores/:videoId', protect, studentOnly, async (req, res) => {
  try {
    const scores = await QuizScore.find({ student: req.user.id, video: req.params.videoId }).sort({ takenAt: -1 });
    res.json({ success: true, scores });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── Notes ────────────────────────────────────────────────────────────────────

// GET /api/progress/note/:videoId  – get student's note for a video
router.get('/note/:videoId', protect, studentOnly, async (req, res) => {
  try {
    const note = await Note.findOne({ student: req.user.id, video: req.params.videoId });
    res.json({ success: true, content: note?.content || '' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/progress/note/:videoId  – save/update student's note
router.put('/note/:videoId', protect, studentOnly, async (req, res) => {
  try {
    const note = await Note.findOneAndUpdate(
      { student: req.user.id, video: req.params.videoId },
      { content: req.body.content, updatedAt: new Date() },
      { upsert: true, new: true }
    );
    res.json({ success: true, note });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── Student Progress Report (Teacher) ───────────────────────────────────────

// GET /api/progress/report/:studentId  – full report for one student (teacher only)
router.get('/report/:studentId', protect, teacherOnly, async (req, res) => {
  try {
    const studentId = req.params.studentId;
    
    // Fetch both student and teacher to verify school match
    const [student, teacher] = await Promise.all([
      Student.findById(studentId).select('name grade school'),
      Teacher.findById(req.user.id).select('school')
    ]);

    if (!student) return res.status(404).json({ success: false, message: 'Student not found' });
    if (!teacher) return res.status(404).json({ success: false, message: 'Teacher profile not found' });

    // Strict school match validation (High security/No overlap)
    if (!student.school || !teacher.school || student.school.toString() !== teacher.school.toString()) {
      return res.status(403).json({ 
        success: false, 
        message: 'Security Alert: You are not authorized to view students from other schools.' 
      });
    }

    const [activities, submissions, quizScores] = await Promise.all([
      Activity.find({ student: studentId }).populate('video', 'title subject concept duration').sort({ watchedAt: -1 }),
      Submission.find({ student: studentId, teacher: req.user.id }).populate('assignment', 'title subject').sort({ submittedAt: -1 }),
      QuizScore.find({ student: studentId }).populate('video', 'title subject').sort({ takenAt: -1 })
    ]);

    const videosWatched = activities.length;
    const videosCompleted = activities.filter(a => a.completed).length;
    const avgQuizScore = quizScores.length
      ? Math.round(quizScores.reduce((s, q) => s + q.percentage, 0) / quizScores.length)
      : null;
    const gradedSubmissions = submissions.filter(s => s.status === 'graded');
    const avgAssignmentScore = gradedSubmissions.length
      ? (gradedSubmissions.reduce((s, sub) => s + sub.marks, 0) / gradedSubmissions.length).toFixed(1)
      : null;

    res.json({
      success: true,
      student: { _id: student._id, name: student.name, grade: student.grade },
      summary: { videosWatched, videosCompleted, avgQuizScore, avgAssignmentScore, totalQuizAttempts: quizScores.length, totalSubmissions: submissions.length },
      activities,
      submissions,
      quizScores
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/progress/all-students  – list all students with brief stats (teacher only)
router.get('/all-students', protect, teacherOnly, async (req, res) => {
  try {
    const teacher = await Teacher.findById(req.user.id).select('school');
    if (!teacher || !teacher.school) {
      return res.json({ success: true, students: [] });
    }

    // High security filter: Only fetch students matching the teacher's school
    const students = await Student.find({ school: teacher.school }).select('name grade createdAt school');
    
    const results = await Promise.all(students.map(async (s) => {
      const [actCount, completedCount, submissions, quizScores] = await Promise.all([
        Activity.countDocuments({ student: s._id }),
        Activity.countDocuments({ student: s._id, completed: true }),
        Submission.find({ student: s._id, teacher: req.user.id, status: 'graded' }).select('marks'),
        QuizScore.find({ student: s._id }).select('percentage')
      ]);
      const avgAssignment = submissions.length ? (submissions.reduce((t, s) => t + s.marks, 0) / submissions.length).toFixed(1) : null;
      const avgQuiz = quizScores.length ? Math.round(quizScores.reduce((t, q) => t + q.percentage, 0) / quizScores.length) : null;
      return { _id: s._id, name: s.name, grade: s.grade, videosWatched: actCount, videosCompleted: completedCount, avgAssignment, avgQuiz, joinedAt: s.createdAt };
    }));
    res.json({ success: true, students: results });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/progress/advanced-analytics  – AI/NN-powered analytics for student
router.get('/advanced-analytics', protect, studentOnly, async (req, res) => {
  try {
    const sid = req.user.id;
    const [activities, submissions, quizScores] = await Promise.all([
      Activity.find({ student: sid }).populate('video', 'title subject concept duration').sort({ watchedAt: 1 }),
      Submission.find({ student: sid, status: 'graded' }).populate('assignment', 'title subject'),
      QuizScore.find({ student: sid }).populate('video', 'title subject').sort({ takenAt: 1 })
    ]);

    const SUBJECTS = ['Mathematics', 'Physical Science', 'Biological Science', 'Social Studies'];

    // Subject-wise performance breakdown
    const subjectStats = SUBJECTS.map(subj => {
      const acts = activities.filter(a => a.video?.subject === subj);
      const quizzes = quizScores.filter(q => q.video?.subject === subj);
      const subs = submissions.filter(s => s.assignment?.subject === subj);
      const avgQuiz = quizzes.length ? Math.round(quizzes.reduce((t, q) => t + q.percentage, 0) / quizzes.length) : 0;
      const avgAssign = subs.length ? parseFloat((subs.reduce((t, s) => t + s.marks, 0) / subs.length).toFixed(1)) : 0;
      const completionRate = acts.length ? Math.round((acts.filter(a => a.completed).length / acts.length) * 100) : 0;
      return { subject: subj, videosWatched: acts.length, completionRate, avgQuiz, avgAssign, quizCount: quizzes.length };
    });

    // Weekly learning trend (last 8 weeks)
    const now = new Date();
    const weeklyTrend = Array.from({ length: 8 }, (_, i) => {
      const wStart = new Date(now); wStart.setDate(now.getDate() - (7 - i) * 7 - 6);
      const wEnd   = new Date(now); wEnd.setDate(now.getDate() - (7 - i) * 7 + 1);
      const weekActs   = activities.filter(a => { const d = new Date(a.watchedAt); return d >= wStart && d <= wEnd; });
      const weekQuizzes = quizScores.filter(q => { const d = new Date(q.takenAt); return d >= wStart && d <= wEnd; });
      const label = `W${i + 1}`;
      return { label, videos: weekActs.length, quizzes: weekQuizzes.length, avgScore: weekQuizzes.length ? Math.round(weekQuizzes.reduce((t, q) => t + q.percentage, 0) / weekQuizzes.length) : 0 };
    });

    // Neural-network style risk score (0-100, higher = at risk)
    const totalVids = activities.length;
    const completedVids = activities.filter(a => a.completed).length;
    const overallQuizAvg = quizScores.length ? quizScores.reduce((t, q) => t + q.percentage, 0) / quizScores.length : 50;
    const recentActivity = activities.filter(a => new Date(a.watchedAt) > new Date(Date.now() - 14 * 86400000)).length;
    const completionScore  = totalVids > 0 ? (completedVids / totalVids) * 100 : 0;
    const engagementScore  = Math.min(100, recentActivity * 12);
    const quizScore        = overallQuizAvg;
    const riskScore = Math.max(0, Math.min(100, Math.round(100 - (completionScore * 0.35 + engagementScore * 0.35 + quizScore * 0.30))));
    const riskLabel = riskScore < 25 ? 'Excellent' : riskScore < 50 ? 'Good' : riskScore < 75 ? 'Needs Attention' : 'At Risk';

    // Learning velocity (avg videos/week over last 4 weeks)
    const last4w = activities.filter(a => new Date(a.watchedAt) > new Date(Date.now() - 28 * 86400000));
    const learningVelocity = parseFloat((last4w.length / 4).toFixed(1));

    // Quiz score trend (last 10)
    const recentQuizTrend = quizScores.slice(-10).map((q, i) => ({ attempt: i + 1, score: q.percentage, subject: q.video?.subject || 'General', title: q.video?.title || '—' }));

    // Cloud storage simulation
    const cloudStorage = {
      used: parseFloat(((activities.length * 0.12) + (quizScores.length * 0.02)).toFixed(2)),
      total: 5.00,
      unit: 'GB',
      syncedAt: new Date().toISOString(),
      status: 'synced'
    };

    // Offline content (videos completed = eligible for offline)
    const offlineEligible = activities.filter(a => a.completed).map(a => ({
      videoId: a.video?._id,
      title: a.video?.title,
      subject: a.video?.subject,
      size: '45 MB'
    })).slice(0, 10);

    res.json({
      success: true,
      riskScore, riskLabel,
      learningVelocity,
      subjectStats,
      weeklyTrend,
      recentQuizTrend,
      cloudStorage,
      offlineEligible,
      summary: {
        totalVideos: totalVids,
        completedVideos: completedVids,
        totalQuizzes: quizScores.length,
        overallQuizAvg: Math.round(overallQuizAvg),
        totalSubmissions: submissions.length
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/progress/my-summary  – student's own summary card
router.get('/my-summary', protect, studentOnly, async (req, res) => {
  try {
    const [activities, submissions, quizScores] = await Promise.all([
      Activity.find({ student: req.user.id }).populate('video', 'title subject'),
      Submission.find({ student: req.user.id, status: 'graded' }).populate('assignment', 'title'),
      QuizScore.find({ student: req.user.id }).sort({ takenAt: -1 }).limit(10)
    ]);
    const videosCompleted = activities.filter(a => a.completed).length;
    const avgAssignmentScore = submissions.length ? (submissions.reduce((t, s) => t + s.marks, 0) / submissions.length).toFixed(1) : null;
    const avgQuizScore = quizScores.length ? Math.round(quizScores.reduce((t, q) => t + q.percentage, 0) / quizScores.length) : null;
    res.json({ success: true, summary: { videosWatched: activities.length, videosCompleted, avgAssignmentScore, avgQuizScore, totalQuizAttempts: quizScores.length, recentQuizzes: quizScores } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
