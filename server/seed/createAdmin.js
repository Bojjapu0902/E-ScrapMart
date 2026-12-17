/**
 * Creates or resets the admin user.
 * Credentials are read from server/.env:
 *   ADMIN_EMAIL=admin123
 *   ADMIN_PASSWORD=yourSecurePassword
 *   ADMIN_NAME=Admin
 *
 * Run from server/:  node seed/createAdmin.js
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env') });
const mongoose = require('mongoose');
const User     = require('../models/User');

const ADMIN_EMAIL    = process.env.ADMIN_EMAIL    || 'admin123';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin123$';
const ADMIN_NAME     = process.env.ADMIN_NAME     || 'Admin';

if (!process.env.MONGO_URI) {
  console.error('Error: MONGO_URI is not set in server/.env');
  process.exit(1);
}

async function main() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB.');

  const existing = await User.findOne({ email: ADMIN_EMAIL });

  if (existing) {
    existing.password = ADMIN_PASSWORD;
    existing.role     = 'admin';
    existing.verified = true;
    await existing.save();
    console.log(`Admin updated  →  email: "${ADMIN_EMAIL}"`);
  } else {
    await User.create({
      name:     ADMIN_NAME,
      email:    ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      role:     'admin',
      verified: true,
    });
    console.log(`Admin created  →  email: "${ADMIN_EMAIL}"`);
  }

  await mongoose.disconnect();
  console.log('Done.');
}

main().catch(err => {
  console.error('Error:', err.message);
  process.exit(1);
});
