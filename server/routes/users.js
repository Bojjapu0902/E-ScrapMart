const express = require('express');
const User     = require('../models/User');
const Listing  = require('../models/Listing');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

/* ── GET /api/users/me/listings ── */
router.get('/me/listings', protect, async (req, res) => {
  try {
    const listings = await Listing.find({ seller: req.user._id })
      .sort({ postedDate: -1 })
      .lean();
    res.json({ success: true, listings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── GET /api/users/:id ── */
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password').lean();
    if (!user || !user.isActive)
      return res.status(404).json({ success: false, message: 'User not found.' });

    const listings = await Listing.find({ seller: req.params.id, active: true })
      .sort({ postedDate: -1 })
      .lean();

    res.json({ success: true, user, listings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── PUT /api/users/me  (update own profile) ── */
router.put('/me', protect, async (req, res) => {
  try {
    const allowedFields = ['name', 'city', 'bio', 'avatar'];
    const updates = {};
    allowedFields.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true, runValidators: true });
    res.json({ success: true, user });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

/* ── GET /api/users  (admin) ── */
router.get('/', protect, adminOnly, async (req, res) => {
  try {
    const users = await User.find({ isActive: true }).select('-password').lean();
    res.json({ success: true, total: users.length, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
