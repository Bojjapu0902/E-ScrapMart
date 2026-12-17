const express     = require('express');
const Listing     = require('../models/Listing');
const { protect, optionalAuth } = require('../middleware/auth');

const router = express.Router();

/* ── GET /api/listings  (public, filterable) ── */
router.get('/', optionalAuth, async (req, res) => {
  try {
    const {
      category, city, condition, verified,
      minPrice, maxPrice, search,
      sort = 'newest', page = 1, limit = 12,
      featured,
    } = req.query;

    const filter = { active: true };

    if (category && category !== 'all')    filter.category  = category;
    if (city)                              filter.city      = new RegExp(city, 'i');
    if (condition)                         filter.condition = condition;
    if (verified === 'true')               filter.verified  = true;
    if (featured === 'true')               filter.featured  = true;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (search) {
      filter.$text = { $search: search };
    }

    const sortMap = {
      newest:    { postedDate: -1 },
      oldest:    { postedDate:  1 },
      price_asc: { price:       1 },
      price_desc:{ price:      -1 },
      popular:   { views:      -1 },
    };
    const sortBy = sortMap[sort] || sortMap.newest;

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Listing.countDocuments(filter);

    const listings = await Listing.find(filter)
      .sort(sortBy)
      .skip(skip)
      .limit(Number(limit))
      .populate('seller', 'name phone city verified rating legacyId avatar')
      .lean();

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      listings,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── GET /api/listings/:id ── */
router.get('/:id', optionalAuth, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id)
      .populate('seller', 'name phone email city verified rating reviews totalListings soldCount since avatar legacyId')
      .lean();

    if (!listing || !listing.active)
      return res.status(404).json({ success: false, message: 'Listing not found.' });

    // Increment views (fire-and-forget)
    Listing.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }).exec();

    res.json({ success: true, listing });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── POST /api/listings  (auth required) ── */
router.post('/', protect, async (req, res) => {
  try {
    const listing = await Listing.create({ ...req.body, seller: req.user._id });
    res.status(201).json({ success: true, listing });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

/* ── PUT /api/listings/:id ── */
router.put('/:id', protect, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found.' });
    if (listing.seller.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not authorised.' });

    const updated = await Listing.findByIdAndUpdate(req.params.id, req.body, {
      new: true, runValidators: true,
    });
    res.json({ success: true, listing: updated });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

/* ── DELETE /api/listings/:id ── */
router.delete('/:id', protect, async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found.' });
    if (listing.seller.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Not authorised.' });

    await listing.deleteOne();
    res.json({ success: true, message: 'Listing deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── PATCH /api/listings/:id/views ── */
router.patch('/:id/views', async (req, res) => {
  try {
    await Listing.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
