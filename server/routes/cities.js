const express = require('express');
const City    = require('../models/City');

const router = express.Router();

/* GET /api/cities */
router.get('/', async (_req, res) => {
  try {
    const all    = await City.find({ isActive: true }).sort({ name: 1 }).lean();
    const cities = all.filter(c => c.type === 'city').map(c => c.name);
    const states = all.filter(c => c.type === 'state').map(c => c.name);
    res.json({ success: true, cities, states });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
