const express     = require('express');
const ServiceArea = require('../models/ServiceArea');

const router = express.Router();

/* GET /api/service-areas — public, returns all active areas */
router.get('/', async (_req, res) => {
  try {
    const serviceAreas = await ServiceArea.find({ isActive: true })
      .sort({ createdAt: 1 })
      .lean();
    res.json({ success: true, serviceAreas });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
