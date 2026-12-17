const CONFIGURED =
  process.env.FIREBASE_PROJECT_ID &&
  process.env.FIREBASE_CLIENT_EMAIL &&
  process.env.FIREBASE_PRIVATE_KEY;

let admin = null;

if (CONFIGURED) {
  try {
    const firebaseAdmin = require('firebase-admin');
    if (!firebaseAdmin.apps.length) {
      firebaseAdmin.initializeApp({
        credential: firebaseAdmin.credential.cert({
          projectId:   process.env.FIREBASE_PROJECT_ID,
          clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
          /* Replace escaped newlines from .env string */
          privateKey:  process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
        }),
      });
    }
    admin = firebaseAdmin;
    console.log('✅ Firebase Admin initialised');
  } catch (err) {
    console.warn('⚠️  Firebase Admin init failed:', err.message);
  }
} else {
  console.log('ℹ️  Firebase Admin not configured — phone OTP via Firebase disabled');
}

const FIREBASE_ADMIN_READY = () => !!admin;

module.exports = { admin, FIREBASE_ADMIN_READY };
