const express = require('express');
const jwt     = require('jsonwebtoken');
const crypto  = require('crypto');
const User    = require('../models/User');
const { protect }              = require('../middleware/auth');
const router = express.Router();

/* ─────────────────────────────────────────────────────────────
   Helpers
───────────────────────────────────────────────────────────── */
const signToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

/* In-memory store for OTP-verified phones (TTL 5 min) */
const verifiedPhones = new Map();

const genOtp = () => Math.floor(100000 + Math.random() * 900000).toString();

const makeOtpStore = (ttlMs = 10 * 60 * 1000) => {
  const map = new Map();
  return {
    store:  (key, otp)  => map.set(key.toLowerCase(), { otp, expires: Date.now() + ttlMs }),
    verify: (key, code) => {
      const entry = map.get(key.toLowerCase());
      if (!entry || entry.expires < Date.now()) return false;
      if (entry.otp !== code) return false;
      map.delete(key.toLowerCase());
      return true;
    },
    delete: (key) => map.delete(key.toLowerCase()),
  };
};

/* Password-reset OTPs */
const emailOtpStore = makeOtpStore();
const storeEmailOtp  = (email, otp)  => emailOtpStore.store(email, otp);
const verifyEmailOtp = (email, code) => emailOtpStore.verify(email, code);
/* Keep the raw map reference so existing delete still works */
const emailOtps = { delete: (k) => emailOtpStore.delete(k) };

/* Login OTPs */
const loginOtpStore = makeOtpStore();

/* Registration email OTPs */
const regOtpStore = makeOtpStore();
const markVerified  = (phone) => verifiedPhones.set(phone, Date.now() + 5 * 60 * 1000);
const checkVerified = (phone) => {
  const exp = verifiedPhones.get(phone);
  return !!(exp && exp > Date.now());
};

/* Lazy Twilio client – only initialised when credentials exist */
let _twilio = null;
const getTwilio = () => {
  if (!_twilio && process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    _twilio = require('twilio')(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  }
  return _twilio;
};

const TWILIO_READY = () =>
  getTwilio() && !!process.env.TWILIO_VERIFY_SERVICE_SID;

/* ════════════════════════════════════════════════════════════
   1. REGISTER  –  POST /api/auth/register
════════════════════════════════════════════════════════════ */
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, emailOtp } = req.body;
    if (!name?.trim())
      return res.status(400).json({ success: false, message: 'Name is required.' });
    if (!email && !phone)
      return res.status(400).json({ success: false, message: 'Email or phone number is required.' });

    /* If an email is provided, require OTP verification */
    if (email) {
      if (!emailOtp)
        return res.status(400).json({ success: false, message: 'Email OTP verification is required. Please verify your email first.' });
      if (!regOtpStore.verify(email, emailOtp))
        return res.status(400).json({ success: false, message: 'Invalid or expired email OTP. Please request a new one.' });
    }

    const orConditions = [];
    if (email) orConditions.push({ email });
    if (phone) orConditions.push({ phone });
    const existing = await User.findOne({ $or: orConditions });
    if (existing)
      return res.status(409).json({ success: false, message: 'An account with this email or phone already exists.' });

    const userData = { name: name.trim(), phone, password };
    if (email) { userData.email = email; userData.verified = true; }
    const user  = await User.create(userData);
    const token = signToken(user._id);
    res.status(201).json({ success: true, token, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ════════════════════════════════════════════════════════════
   2. LOGIN (email or phone + password)  –  POST /api/auth/login
════════════════════════════════════════════════════════════ */
router.post('/login', async (req, res) => {
  try {
    const { email, phone, password } = req.body;
    if (!password)
      return res.status(400).json({ success: false, message: 'Password is required.' });

    const query = email ? { email } : { phone };
    const user  = await User.findOne(query).select('+password');
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid credentials. Please check your details.' });

    const token = signToken(user._id);
    res.json({ success: true, token, user });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ════════════════════════════════════════════════════════════
   3. SEND OTP  –  POST /api/auth/send-otp
   Sends a real SMS via Twilio Verify, or demo mode if not configured.
════════════════════════════════════════════════════════════ */
router.post('/send-otp', async (req, res) => {
  try {
    const { phone } = req.body;
    if (!phone || !/^\d{10}$/.test(phone))
      return res.status(400).json({ success: false, message: 'Enter a valid 10-digit mobile number.' });

    if (TWILIO_READY()) {
      await getTwilio()
        .verify.v2
        .services(process.env.TWILIO_VERIFY_SERVICE_SID)
        .verifications.create({ to: `+91${phone}`, channel: 'sms' });

      res.json({ success: true, message: `OTP sent to +91 ${phone}`, demo: false });
    } else {
      /* ── Demo mode ── */
      res.json({ success: true, message: `Demo OTP sent to +91 ${phone}`, demo: true });
    }
  } catch (err) {
    console.error('send-otp error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to send OTP. Please try again.' });
  }
});

/* ════════════════════════════════════════════════════════════
   4. VERIFY OTP  –  POST /api/auth/verify-otp
   Verifies the OTP code. Returns user+token if existing, or
   { isNew: true } if phone not registered yet.
════════════════════════════════════════════════════════════ */
router.post('/verify-otp', async (req, res) => {
  try {
    const { phone, code } = req.body;
    if (!phone || !code)
      return res.status(400).json({ success: false, message: 'Phone and OTP code are required.' });

    let verified = false;

    if (TWILIO_READY()) {
      const result = await getTwilio()
        .verify.v2
        .services(process.env.TWILIO_VERIFY_SERVICE_SID)
        .verificationChecks.create({ to: `+91${phone}`, code });
      verified = result.status === 'approved';
    } else {
      /* Demo mode: accept '123456' */
      verified = code === '123456';
    }

    if (!verified)
      return res.status(400).json({ success: false, message: 'Incorrect or expired OTP. Please try again.' });

    /* OTP valid — find existing user */
    const user = await User.findOne({ phone });
    if (user) {
      /* Mark phone as verified on the user document */
      if (!user.phoneVerified) {
        user.phoneVerified = true;
        await user.save({ validateBeforeSave: false });
      }
      const token = signToken(user._id);
      return res.json({ success: true, user, token });
    }

    /* New phone — store in memory so register-phone can proceed */
    markVerified(phone);
    res.json({ success: true, isNew: true });
  } catch (err) {
    console.error('verify-otp error:', err.message);
    res.status(500).json({ success: false, message: 'OTP verification failed. Please try again.' });
  }
});

/* ════════════════════════════════════════════════════════════
   5. REGISTER VIA PHONE  –  POST /api/auth/register-phone
   Called after OTP verified for a new phone number.
════════════════════════════════════════════════════════════ */
router.post('/register-phone', async (req, res) => {
  try {
    const { phone, name } = req.body;
    if (!phone || !name?.trim())
      return res.status(400).json({ success: false, message: 'Phone and name are required.' });

    if (!checkVerified(phone))
      return res.status(403).json({
        success: false,
        message: 'Phone not verified or session expired. Please re-verify your OTP.',
      });

    /* Guard against race conditions */
    let user = await User.findOne({ phone });
    if (!user) {
      user = await User.create({ name: name.trim(), phone, phoneVerified: true, verified: true });
    }

    verifiedPhones.delete(phone); // consume the one-time slot
    const token = signToken(user._id);
    res.status(201).json({ success: true, user, token });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ════════════════════════════════════════════════════════════
   6. GOOGLE OAUTH  –  POST /api/auth/google
   Receives the access_token from @react-oauth/google (implicit flow),
   fetches profile from Google, then finds or creates our user.
════════════════════════════════════════════════════════════ */
router.post('/google', async (req, res) => {
  try {
    const { accessToken } = req.body;
    if (!accessToken)
      return res.status(400).json({ success: false, message: 'Google access token is required.' });

    /* Verify by calling Google's userinfo endpoint */
    const googleRes = await fetch(
      `https://www.googleapis.com/oauth2/v3/userinfo?access_token=${accessToken}`
    );
    if (!googleRes.ok)
      return res.status(401).json({ success: false, message: 'Invalid Google token. Please try again.' });

    const { sub: googleId, email, name, picture, email_verified } = await googleRes.json();

    if (!email || !email_verified)
      return res.status(400).json({ success: false, message: 'Google account must have a verified email.' });

    /* Find existing user by googleId OR email */
    let user = await User.findOne({ $or: [{ googleId }, { email }] });

    if (user) {
      /* Link Google ID to existing account if not already linked */
      if (!user.googleId) { user.googleId = googleId; }
      if (picture && !user.avatar) { user.avatar = picture; }
      await user.save({ validateBeforeSave: false });
    } else {
      /* New user via Google */
      user = await User.create({
        googleId,
        name:     name || email.split('@')[0],
        email,
        avatar:   picture || null,
        verified: true,
      });
    }

    const token = signToken(user._id);
    res.json({ success: true, token, user });
  } catch (err) {
    console.error('google-auth error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ════════════════════════════════════════════════════════════
   7. FORGOT PASSWORD  –  POST /api/auth/forgot-password
════════════════════════════════════════════════════════════ */
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email)
      return res.status(400).json({ success: false, message: 'Email address is required.' });

    const user = await User.findOne({ email });

    /* Always respond success — don't reveal whether the email exists */
    if (!user) return res.json({ success: true });

    /* Generate raw token, store hashed version */
    const rawToken = crypto.randomBytes(32).toString('hex');
    const hashed   = crypto.createHash('sha256').update(rawToken).digest('hex');

    user.resetPasswordToken   = hashed;
    user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
    await user.save({ validateBeforeSave: false });

    const resetUrl = `${process.env.CLIENT_URL || 'http://localhost:3000'}/reset-password/${rawToken}`;

    try {
      const { sendResetEmail } = require('../config/email');
      await sendResetEmail({ to: email, name: user.name, resetUrl });
    } catch (emailErr) {
      /* Roll back token on email failure */
      user.resetPasswordToken   = undefined;
      user.resetPasswordExpires = undefined;
      await user.save({ validateBeforeSave: false });
      return res.status(500).json({
        success: false,
        message: 'Could not send the reset email. Check SMTP settings in server/.env',
      });
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ════════════════════════════════════════════════════════════
   8. RESET PASSWORD  –  POST /api/auth/reset-password/:token
════════════════════════════════════════════════════════════ */
router.post('/reset-password/:token', async (req, res) => {
  try {
    const { password } = req.body;
    if (!password || password.length < 6)
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });

    const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');
    const user   = await User.findOne({
      resetPasswordToken:   hashed,
      resetPasswordExpires: { $gt: Date.now() },
    });

    if (!user)
      return res.status(400).json({ success: false, message: 'Reset link is invalid or has expired. Please request a new one.' });

    user.password             = password;
    user.resetPasswordToken   = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    const token = signToken(user._id);
    res.json({ success: true, message: 'Password reset successful.', user, token });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});


/* ════════════════════════════════════════════════════════════
   10. GET CURRENT USER  –  GET /api/auth/me
════════════════════════════════════════════════════════════ */
router.get('/me', protect, (req, res) => {
  res.json({ success: true, user: req.user });
});

/* ════════════════════════════════════════════════════════════
   11. SEND EMAIL OTP  –  POST /api/auth/send-email-otp
   Generates a 6-digit OTP, stores it in memory (10 min TTL),
   and sends it to the registered email address.
════════════════════════════════════════════════════════════ */
router.post('/send-email-otp', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ success: false, message: 'Email address is required.' });

    const user = await User.findOne({ email: email.toLowerCase() });
    /* Always respond success — don't reveal whether the email is registered */
    if (!user) {
      console.log(`[send-email-otp] email not found in DB: ${email}`);
      return res.json({ success: true });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    storeEmailOtp(email, otp);

    try {
      const { sendOtpEmail } = require('../config/email');
      await sendOtpEmail({ to: email, name: user.name, otp });
      console.log(`[send-email-otp] OTP sent to ${email}`);
    } catch (emailErr) {
      console.error('[send-email-otp] SMTP error:', emailErr.message);
      emailOtps.delete(email.toLowerCase());
      return res.status(500).json({
        success: false,
        message: 'Could not send OTP email. Check SMTP settings in server/.env',
      });
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ════════════════════════════════════════════════════════════
   12. SEND LOGIN OTP  –  POST /api/auth/send-login-otp
   Validates credentials first, then sends a 6-digit OTP to the email.
   Client calls this instead of /login for email-based auth.
════════════════════════════════════════════════════════════ */
router.post('/send-login-otp', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password)
      return res.status(400).json({ success: false, message: 'Email and password are required.' });

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(password)))
      return res.status(401).json({ success: false, message: 'Invalid credentials. Please check your details.' });

    const otp = genOtp();
    loginOtpStore.store(email, otp);

    try {
      const { sendLoginOtpEmail } = require('../config/email');
      await sendLoginOtpEmail({ to: email, name: user.name, otp });
    } catch (emailErr) {
      loginOtpStore.delete(email);
      return res.status(500).json({ success: false, message: 'Could not send OTP email. Check SMTP settings in server/.env' });
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ════════════════════════════════════════════════════════════
   13. VERIFY LOGIN OTP  –  POST /api/auth/verify-login-otp
   Verifies the OTP and returns user + token.
════════════════════════════════════════════════════════════ */
router.post('/verify-login-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;
    if (!email || !otp)
      return res.status(400).json({ success: false, message: 'Email and OTP are required.' });

    if (!loginOtpStore.verify(email, otp))
      return res.status(400).json({ success: false, message: 'Incorrect or expired OTP. Please try again.' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user)
      return res.status(404).json({ success: false, message: 'Account not found.' });

    const token = signToken(user._id);
    res.json({ success: true, user, token });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ════════════════════════════════════════════════════════════
   14. SEND REGISTER OTP  –  POST /api/auth/send-register-otp
   Checks email is not taken, then sends OTP for email verification.
════════════════════════════════════════════════════════════ */
router.post('/send-register-otp', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email)
      return res.status(400).json({ success: false, message: 'Email address is required.' });

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing)
      return res.status(409).json({ success: false, message: 'An account with this email already exists.' });

    const otp = genOtp();
    regOtpStore.store(email, otp);

    try {
      const { sendRegisterOtpEmail } = require('../config/email');
      await sendRegisterOtpEmail({ to: email, otp });
    } catch (emailErr) {
      regOtpStore.delete(email);
      return res.status(500).json({ success: false, message: 'Could not send OTP email. Check SMTP settings in server/.env' });
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ════════════════════════════════════════════════════════════
   12. RESET PASSWORD WITH OTP  –  POST /api/auth/reset-password-otp
   Verifies the email OTP and resets the user's password in one step.
   Returns user + token so the client can auto-login.
════════════════════════════════════════════════════════════ */
router.post('/reset-password-otp', async (req, res) => {
  try {
    const { email, otp, password } = req.body;
    if (!email || !otp || !password)
      return res.status(400).json({ success: false, message: 'Email, OTP, and new password are required.' });
    if (password.length < 6)
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });

    if (!verifyEmailOtp(email, otp))
      return res.status(400).json({ success: false, message: 'Incorrect or expired OTP. Please try again.' });

    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user)
      return res.status(404).json({ success: false, message: 'Account not found.' });

    user.password             = password;
    user.resetPasswordToken   = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    const token = signToken(user._id);
    res.json({ success: true, message: 'Password reset successful.', user, token });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
