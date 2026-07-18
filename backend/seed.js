require('dotenv').config();
const mongoose = require('mongoose');
const Teacher = require('./models/Teacher');
const Video = require('./models/Video');

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/micro_video_learning')
  .then(() => console.log('MongoDB Connected'))
  .catch(err => console.log(err));

async function seedData() {
  try {
    // Clear existing for clean slate
    await Teacher.deleteMany({});
    await Video.deleteMany({});

    // Create a demo teacher
    const teacher = await Teacher.create({
      name: 'Demo Teacher',
      email: 'teacher@demo.com',
      password: 'password123',
      subject: 'Biological Science'
    });

    console.log('Teacher created:', teacher.email);

    // Create demo videos
    const videos = [
      {
        title: 'Introduction to Photosynthesis',
        description: 'Learn how plants make their own food using sunlight.',
        subject: 'Biological Science',
        concept: 'Photosynthesis',
        content: 'Photosynthesis is the process used by plants, algae and certain bacteria to harness energy from sunlight and turn it into chemical energy. The process converts water and carbon dioxide into glucose and oxygen. This is a crucial process for life on Earth as it provides the primary energy source for most ecosystems.',
        language: 'en',
        videoUrl: 'speech-synthesis',
        duration: 30, // seconds
        isProcessed: true,
        uploadedBy: teacher._id,
        tags: ['botany', 'plants', 'biology']
      },
      {
        title: 'Newton\'s Laws of Motion',
        description: 'Understanding the fundamental laws of classical mechanics.',
        subject: 'Physical Science',
        concept: 'Gravity',
        content: 'Newton\'s first law states that every object will remain at rest or in uniform motion in a straight line unless compelled to change its state by the action of an external force. His second law reveals how the velocity of an object changes when it is subjected to an external force.',
        language: 'en',
        videoUrl: 'speech-synthesis',
        duration: 45,
        isProcessed: true,
        uploadedBy: teacher._id,
        tags: ['physics', 'motion']
      },
      {
        title: 'Solar System Exploration',
        description: 'A journey through our cosmic neighborhood.',
        subject: 'Physical Science',
        concept: 'Space',
        content: 'The Solar System is the gravitationally bound system of the Sun and the objects that orbit it. It formed 4.6 billion years ago from the gravitational collapse of a giant interstellar molecular cloud. The vast majority of the system\'s mass is in the Sun, with most of the remaining mass contained in Jupiter.',
        language: 'en',
        videoUrl: 'speech-synthesis',
        duration: 60,
        isProcessed: true,
        uploadedBy: teacher._id,
        tags: ['space', 'astronomy']
      }
    ];

    await Video.insertMany(videos);
    console.log('Demo videos added to database!');

    process.exit();
  } catch (error) {
    console.error('Error seeding data:', error);
    process.exit(1);
  }
}

seedData();
