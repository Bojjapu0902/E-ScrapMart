import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';

const firebaseConfig = {
  apiKey:            process.env.REACT_APP_FIREBASE_API_KEY,
  authDomain:        process.env.REACT_APP_FIREBASE_AUTH_DOMAIN,
  projectId:         process.env.REACT_APP_FIREBASE_PROJECT_ID,
  storageBucket:     process.env.REACT_APP_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID,
  appId:             process.env.REACT_APP_FIREBASE_APP_ID,
};

/**
 * True when all required Firebase env vars are present.
 * PhoneFlow uses this to switch between Firebase OTP and demo mode.
 */
export const FIREBASE_CONFIGURED =
  !!firebaseConfig.apiKey && !!firebaseConfig.projectId;

/**
 * Firebase Auth instance — null when Firebase is not configured.
 * Guards prevent usage when null.
 */
let firebaseAuth = null;

if (FIREBASE_CONFIGURED) {
  const app = getApps().length ? getApps()[0] : initializeApp(firebaseConfig);
  firebaseAuth = getAuth(app);
}

export { firebaseAuth as auth };
