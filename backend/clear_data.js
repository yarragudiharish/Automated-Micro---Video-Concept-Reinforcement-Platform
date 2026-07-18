/**
 * clear_data.js – deletes all videos and related data from MongoDB.
 * Run with: node clear_data.js
 */
require('dotenv').config();
const mongoose = require('mongoose');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/micro_video_learning';

async function main() {
  await mongoose.connect(MONGO_URI);
  console.log('Connected to MongoDB:', MONGO_URI);

  const db = mongoose.connection.db;
  const collections = ['videos', 'activities', 'quizscores', 'notes', 'submissions', 'assignments'];

  for (const col of collections) {
    try {
      const result = await db.collection(col).deleteMany({});
      console.log(`✅ ${col}: deleted ${result.deletedCount} document(s)`);
    } catch (e) {
      console.warn(`⚠️  ${col}: ${e.message}`);
    }
  }

  await mongoose.disconnect();
  console.log('\nDone. All video-related data has been removed.');
}

main().catch(err => { console.error(err); process.exit(1); });
