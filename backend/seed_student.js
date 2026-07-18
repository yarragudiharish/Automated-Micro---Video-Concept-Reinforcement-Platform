require('dotenv').config();
const mongoose = require('mongoose');
const Student = require('./models/Student');

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/micro_video_learning')
  .then(async () => {
    console.log('MongoDB Connected');
    await Student.deleteMany({});
    await Student.create({
      name: 'Alex Smith',
      password: 'password123',
      grade: '10'
    });
    console.log('Student created: Alex Smith');
    process.exit();
  })
  .catch(err => {
    console.log(err);
    process.exit(1);
  });
