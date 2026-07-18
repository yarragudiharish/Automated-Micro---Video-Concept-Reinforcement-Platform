const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    console.error('💡 Make sure MongoDB is running on your system.');
    console.error('   Install: https://www.mongodb.com/try/download/community');
    console.error('   Or use: mongod --dbpath <path>');
    process.exit(1);
  }
};

module.exports = connectDB;
