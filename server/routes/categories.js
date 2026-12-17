const express  = require('express');
const Category = require('../models/Category');
const Listing  = require('../models/Listing');
const { protect, adminOnly } = require('../middleware/auth');

const router = express.Router();

/* ── GET /api/categories ── */
router.get('/', async (req, res) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ label: 1 }).lean();
    res.json({ success: true, categories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── GET /api/categories/:slug ── */
router.get('/:slug', async (req, res) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug }).lean();
    if (!category) return res.status(404).json({ success: false, message: 'Category not found.' });

    const listings = await Listing.find({ category: req.params.slug, active: true })
      .sort({ postedDate: -1 })
      .limit(20)
      .lean();

    res.json({ success: true, category, listings });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── POST /api/categories  (admin) ── */
router.post('/', protect, adminOnly, async (req, res) => {
  try {
    const category = await Category.create(req.body);
    res.status(201).json({ success: true, category });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

module.exports = router;
