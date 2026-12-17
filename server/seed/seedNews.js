/**
 * News Seed Script
 * Run: node seed/seedNews.js
 *
 * Inserts the default news ticker items into the News collection.
 * Safe to run multiple times — clears existing news before inserting.
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const News     = require('../models/News');

const NEWS_DATA = [
  { emoji: '🔴', title: 'Iron scrap prices up 3% this week · ₹25/kg in Hyderabad',             sortOrder: 0 },
  { emoji: '📈', title: 'Copper hits ₹450/kg — highest rate in 6 months',                       sortOrder: 1 },
  { emoji: '♻️', title: 'Govt announces new e-waste recycling initiative across 50 cities',      sortOrder: 2 },
  { emoji: '🟢', title: 'Paper scrap demand surges ahead of festive season · ₹10/kg',            sortOrder: 3 },
  { emoji: '⚡', title: 'Aluminium trading at ₹95/kg · Limited collection slots available',      sortOrder: 4 },
  { emoji: '🏭', title: 'New scrap centres opening in Bengaluru, Chennai & Pune',                sortOrder: 5 },
  { emoji: '📦', title: 'Plastic PET bottles at ₹12/kg · Book your pickup now',                 sortOrder: 6 },
];

async function seedNews() {
  console.log('─'.repeat(50));
  console.log('📰 News Seed Script Starting…');
  console.log('─'.repeat(50));

  await mongoose.connect(process.env.MONGO_URI, { dbName: process.env.DB_NAME || 'ScrapBazar' });
  console.log(`✅ Connected to MongoDB → db: ${mongoose.connection.name}`);

  await News.deleteMany({});
  console.log('  🗑  Cleared existing news items');

  const docs = NEWS_DATA.map(n => ({ ...n, isActive: true }));
  await News.insertMany(docs);
  console.log(`  ✔  ${docs.length} news items inserted`);

  console.log('─'.repeat(50));
  console.log('🎉 News seed completed!');
  console.log('─'.repeat(50));

  await mongoose.disconnect();
  process.exit(0);
}

seedNews().catch(err => {
  console.error('❌ News seed failed:', err.message);
  mongoose.disconnect();
  process.exit(1);
});
