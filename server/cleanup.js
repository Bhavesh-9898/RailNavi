/**
 * One-time cleanup script: clear stale data, drop bad indexes, seed admin user
 */
require('dotenv').config();
const mongoose = require('mongoose');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/railnavi_app';

async function run() {
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');

  const db = mongoose.connection.db;

  // 1. Clear all old data
  await db.collection('users').deleteMany({});
  await db.collection('stations').deleteMany({});
  await db.collection('trains').deleteMany({});
  console.log('✅ Cleared all collections');

  // 2. Drop old indexes that might conflict
  try { await db.collection('stations').dropIndexes(); } catch (e) { /* ok */ }
  try { await db.collection('users').dropIndexes(); } catch (e) { /* ok */ }
  console.log('✅ Dropped old indexes');

  // 3. Seed admin user
  const bcrypt = require('bcryptjs');
  const hashedPassword = await bcrypt.hash('admin123', 10);
  await db.collection('users').insertOne({
    name: 'Admin User',
    email: 'admin@railnavi.com',
    password: hashedPassword,
    role: 'ADMIN',
    createdAt: new Date(),
    updatedAt: new Date()
  });
  console.log('✅ Seeded admin user: admin@railnavi.com / admin123');

  await mongoose.disconnect();
  console.log('\nDone! You can now start the server.');
  process.exit(0);
}

run().catch(err => { console.error(err); process.exit(1); });
