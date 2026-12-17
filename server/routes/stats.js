const express = require('express');
const Stats   = require('../models/Stats');

const router = express.Router();

/* ── GET /api/stats ── */
router.get('/', async (req, res) => {
  try {
    const stats = await Stats.find().sort({ order: 1 }).lean();
    res.json({ success: true, stats });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
