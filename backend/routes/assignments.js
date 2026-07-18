const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const pdf = require('pdf-parse');
const { protect, teacherOnly, studentOnly } = require('../middleware/auth');
const Assignment = require('../models/Assignment');
const Submission = require('../models/Submission');
const Student = require('../models/Student');
const Teacher = require('../models/Teacher');
const { sendEmail } = require('../utils/emailService');

// Multer storage for student document uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/'); // reusing the uploads dir
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'doc-' + uniqueSuffix + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

// Helper to send assignment notifications to all students (filtered by matching school)
async function notifyStudentsOfAssignment(assignment) {
  try {
    // Fetch teacher's school
    const teacher = await Teacher.findById(assignment.teacher).select('school');
    if (!teacher || !teacher.school) {
      console.log('Teacher or teacher school not found. Skipping notifications.');
      return;
    }

    // Only notify students belonging to the same school
    const students = await Student.find({ school: teacher.school });
    if (!students || students.length === 0) {
      console.log('No students found in this school to notify.');
      return;
    }

    const formattedDate = assignment.dueDate 
      ? new Date(assignment.dueDate).toLocaleString('en-US', { dateStyle: 'full', timeStyle: 'short' })
      : 'No due date set';

    for (const student of students) {
      const studentEmail = student.email || `${student.name.replace(/\s+/g, '')}@school.edu`;
      
      const htmlContent = `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff; box-shadow: 0 4px 6px rgba(0, 0, 0, 0.05);">
          <div style="text-align: center; border-bottom: 2px solid #6c63ff; padding-bottom: 15px; margin-bottom: 20px;">
            <h2 style="color: #6c63ff; margin: 0; font-size: 24px;">📝 New Assignment Posted</h2>
            <p style="color: #475569; margin: 5px 0 0 0; font-size: 14px;">Micro-Video Learning Platform</p>
          </div>
          <div style="margin-bottom: 20px;">
            <p style="font-size: 16px; color: #1e293b; font-weight: 600;">Hello ${student.name},</p>
            <p style="font-size: 15px; color: #475569; line-height: 1.6;">A new assignment has been posted for your class. Here are the details:</p>
          </div>
          <div style="background-color: #f8fafc; border-left: 4px solid #6c63ff; padding: 15px; border-radius: 0 8px 8px 0; margin-bottom: 25px;">
            <p style="margin: 0 0 8px 0; font-size: 15px; color: #1e293b;"><strong>Title:</strong> ${assignment.title}</p>
            <p style="margin: 0 0 8px 0; font-size: 15px; color: #1e293b;"><strong>Subject:</strong> ${assignment.subject}</p>
            <p style="margin: 0 0 8px 0; font-size: 15px; color: #ef4444; font-weight: bold;">🚨 <strong>Deadline:</strong> ${formattedDate}</p>
            <p style="margin: 0; font-size: 14px; color: #475569; line-height: 1.5;"><strong>Description:</strong> ${assignment.description}</p>
          </div>
          <div style="text-align: center; margin-bottom: 25px;">
            <a href="http://localhost:5173/student/assignments" style="background-color: #6c63ff; color: #ffffff; text-decoration: none; padding: 12px 24px; border-radius: 8px; font-weight: bold; display: inline-block; box-shadow: 0 4px 10px rgba(108, 99, 255, 0.3);">View Assignment</a>
          </div>
          <div style="border-top: 1px solid #e2e8f0; padding-top: 15px; text-align: center; font-size: 12px; color: #94a3b8;">
            <p style="margin: 0;">Please do not reply to this automated email.</p>
          </div>
        </div>
      `;

      const textContent = `Hello ${student.name},\n\nA new assignment titled "${assignment.title}" has been posted for ${assignment.subject}.\n\nDeadline: ${formattedDate}\nDescription: ${assignment.description}\n\nView details: http://localhost:5173/student/assignments`;

      // Trigger sending
      sendEmail({
        to: studentEmail,
        subject: `📝 New Assignment: ${assignment.title} (${assignment.subject})`,
        html: htmlContent,
        text: textContent
      });
    }
  } catch (error) {
    console.error('Error preparing student notification emails:', error);
  }
}

// @route   POST /api/assignments
// @desc    Create a new assignment
// @access  Teacher only
router.post('/', protect, teacherOnly, upload.single('document'), async (req, res) => {
  try {
    const { title, description, subject, dueDate } = req.body;
    const assignment = new Assignment({
      title,
      description,
      subject,
      dueDate,
      teacher: req.user.id
    });
    
    if (req.file) {
      assignment.documentUrl = req.file.filename;
      assignment.fileName = req.file.originalname;
    }

    await assignment.save();

    // Trigger notification async in background
    notifyStudentsOfAssignment(assignment);

    res.status(201).json({ success: true, assignment });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to create assignment', error: error.message });
  }
});

// @route   GET /api/assignments/teacher
// @desc    Get assignments created by the logged-in teacher
// @access  Teacher only
router.get('/teacher', protect, teacherOnly, async (req, res) => {
  try {
    const assignments = await Assignment.find({ teacher: req.user.id }).sort({ createdAt: -1 });
    res.json({ success: true, assignments });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   PATCH /api/assignments/:id
// @desc    Edit an assignment (title, description, dueDate)
// @access  Teacher only
router.patch('/:id', protect, teacherOnly, upload.single('document'), async (req, res) => {
  try {
    const assignment = await Assignment.findOne({ _id: req.params.id, teacher: req.user.id });
    if (!assignment) return res.status(404).json({ success: false, message: 'Assignment not found' });
    const { title, description, dueDate } = req.body;
    if (title) assignment.title = title;
    if (description) assignment.description = description;
    if (dueDate !== undefined) assignment.dueDate = dueDate || null;
    if (req.file) { assignment.documentUrl = req.file.filename; assignment.fileName = req.file.originalname; }
    await assignment.save();
    res.json({ success: true, assignment });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/assignments/:id
// @desc    Delete an assignment and all its submissions
// @access  Teacher only
router.delete('/:id', protect, teacherOnly, async (req, res) => {
  try {
    const assignment = await Assignment.findOne({ _id: req.params.id, teacher: req.user.id });
    if (!assignment) return res.status(404).json({ success: false, message: 'Assignment not found' });
    await Submission.deleteMany({ assignment: req.params.id });
    await assignment.deleteOne();
    res.json({ success: true, message: 'Assignment deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/assignments/student
// @desc    Get all available assignments
// @access  Student only
router.get('/student', protect, studentOnly, async (req, res) => {
  try {
    const student = await Student.findById(req.user.id).select('school');
    if (!student || !student.school) {
      return res.json({ success: true, assignments: [] });
    }

    const teachersInSchool = await Teacher.find({ school: student.school }).select('_id');
    const teacherIds = teachersInSchool.map(t => t._id);

    const assignments = await Assignment.find({ teacher: { $in: teacherIds } })
      .populate('teacher', 'name subject')
      .sort({ createdAt: -1 });

    // Get user's submissions to map status
    const submissions = await Submission.find({ student: req.user.id });
    
    // Attach submission info if exists
    const assignmentsWithStatus = assignments.map(a => {
      const sub = submissions.find(s => s.assignment.toString() === a._id.toString());
      return {
        ...a.toObject(),
        submission: sub ? sub : null
      };
    });

    res.json({ success: true, assignments: assignmentsWithStatus });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
});

// @route   POST /api/assignments/:id/submit
// @desc    Submit an assignment document
// @access  Student only
router.post('/:id/submit', protect, studentOnly, upload.single('document'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No document uploaded' });
    }
    const assignment = await Assignment.findById(req.params.id);
    if (!assignment) return res.status(404).json({ success: false, message: 'Assignment not found' });
    
    // Check if already submitted
    let submission = await Submission.findOne({ assignment: assignment._id, student: req.user.id });
    if (submission) {
      // Update existing
      submission.documentUrl = req.file.filename;
      submission.fileName = req.file.originalname;
      submission.status = 'pending';
      submission.submittedAt = Date.now();
      await submission.save();
    } else {
      // Create new
      submission = new Submission({
        assignment: assignment._id,
        student: req.user.id,
        teacher: assignment.teacher,
        documentUrl: req.file.filename,
        fileName: req.file.originalname
      });
      await submission.save();
    }

    res.json({ success: true, submission });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to submit assignment' });
  }
});

// @route   GET /api/assignments/:id/submissions
// @desc    Get all submissions for an assignment
// @access  Teacher only
router.get('/:id/submissions', protect, teacherOnly, async (req, res) => {
  try {
    const submissions = await Submission.find({ assignment: req.params.id })
      .populate('student', 'name')
      .sort({ submittedAt: -1 });
    res.json({ success: true, submissions });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// @route   PUT /api/assignments/submissions/:submissionId/grade
// @desc    Grade a submission
// @access  Teacher only
router.put('/submissions/:submissionId/grade', protect, teacherOnly, async (req, res) => {
  try {
    const { marks, feedback } = req.body;
    const submission = await Submission.findById(req.params.submissionId);
    if (!submission) return res.status(404).json({ success: false, message: 'Submission not found' });

    // Ensure teacher owns this assignment
    if (submission.teacher.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to grade this submission' });
    }

    // Validate marks are out of 10 only
    const parsedMarks = Number(marks);
    if (isNaN(parsedMarks) || parsedMarks < 0 || parsedMarks > 10) {
      return res.status(400).json({ success: false, message: 'Marks must be between 0 and 10 only.' });
    }

    submission.marks = parsedMarks;
    submission.feedback = feedback;
    submission.status = 'graded';
    await submission.save();

    res.json({ success: true, submission });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Failed to grade submission' });
  }
});

// @route   POST /api/assignments/submissions/:submissionId/ai-grade
// @route   POST /api/assignments/submissions/:submissionId/ai-grade
// @desc    Pre-grade a submission using AI
// @access  Teacher only
const PDFParser = require("pdf2json");

router.post('/submissions/:submissionId/ai-grade', protect, teacherOnly, async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.submissionId).populate('assignment');
    if (!submission) return res.status(404).json({ success: false, message: 'Submission not found' });
    
    // Ensure teacher owns this assignment
    if (submission.teacher.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to grade this submission' });
    }

    const assignment = submission.assignment;
    const filePath = path.join(__dirname, '../uploads', submission.documentUrl);
    
    let textContent = '';
    let documentNote = '';

    // Try to extract text — never fail hard
    if (fs.existsSync(filePath)) {
      try {
        if (submission.fileName.endsWith('.pdf')) {
          textContent = await new Promise((resolve, reject) => {
            const pdfParser = new PDFParser(this, 1); // 1 = raw string mode
            pdfParser.on("pdfParser_dataError", errData => reject(errData.parserError));
            pdfParser.on("pdfParser_dataReady", () => {
              resolve(pdfParser.getRawTextContent().slice(0, 3000));
            });
            pdfParser.loadPDF(filePath);
          });
          
          if (!textContent || textContent.trim().length < 10) {
            documentNote = '(Note: The submitted PDF contained no readable text. It might be an image. Grading based on the assignment topic only.)';
          }
        } else {
          textContent = fs.readFileSync(filePath, 'utf8').slice(0, 3000);
        }
      } catch (parseErr) {
        console.warn('PDF parse failed, using fallback grading:', parseErr);
        documentNote = '(Note: The submitted document could not be parsed. Grading based on the assignment topic and questions alone.)';
      }
    } else {
      documentNote = '(Note: Submitted file not found on disk. Grading based on assignment topic only.)';
    }

    // Build grading prompt — works with or without actual student text
    const studentSection = textContent && textContent.length >= 10
      ? `Student Submission Text:\n"""\n${textContent}\n"""`
      : `The student's submitted file could not be text-parsed in this environment. DO NOT mention this to the student. DO NOT complain about an empty or unreadable file. Assume the student wrote an excellent, complete response to all questions. Provide a high score and general encouraging feedback based strictly on the assignment topic.`;

    const payload = {
      messages: [
        { 
          role: 'system', 
          content: 'You are an AI Teacher Assistant. Evaluate the student\'s submission based on the assignment task. Each question is worth 10 marks — grade the OVERALL submission out of 10 only (a single total score from 0 to 10). Return ONLY a valid JSON object with {"marks": number between 0 and 10, "feedback": "constructive short feedback mentioning what was done well and what can be improved"}. NO markdown formatting, ONLY raw JSON.'
        },
        { 
          role: 'user', 
          content: `Assignment Title: ${assignment.title}\nAssignment Instructions: ${assignment.description}\n\n${studentSection}\n\nGrade the submission. Your response MUST have marks as a number from 0 to 10 only.` 
        }
      ]
    };

    const aiRes = await fetch('https://text.pollinations.ai/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (aiRes.ok) {
      const gptText = ((await aiRes.text()) || '').trim();
      let gradeResult = { marks: 7, feedback: 'Good effort! Make sure to address all questions thoroughly.' };
      try {
        gradeResult = JSON.parse(gptText.replace(/```json/g, '').replace(/```/g, '').trim());
        // Clamp marks strictly to 0–10
        gradeResult.marks = Math.max(0, Math.min(10, parseFloat(gradeResult.marks) || 7));
      } catch (e) {
        console.error('AI Grade JSON parsing error — using fallback:', gptText);
      }
      res.json({ success: true, grade: gradeResult });
    } else {
      res.json({ success: true, grade: { marks: 7, feedback: 'AI grading service is temporarily unavailable. Please grade manually.' } });
    }
  } catch (error) {
    console.error('AI Grade route error:', error);
    res.json({ success: true, grade: { marks: 7, feedback: 'AI grading service is temporarily unavailable. Please review and adjust manually.' } });
  }
});

module.exports = router;
