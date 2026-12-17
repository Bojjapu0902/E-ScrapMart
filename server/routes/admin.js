const express              = require('express');
const Listing              = require('../models/Listing');
const User                 = require('../models/User');
const Category             = require('../models/Category');
const City                 = require('../models/City');
const SellRequest          = require('../models/SellRequest');
const ServiceArea          = require('../models/ServiceArea');
const AdminNotification    = require('../models/AdminNotification');
const { protect, adminOnly, staffOrAdmin, hasPermission } = require('../middleware/auth');
const { sendApprovalEmail, sendRejectionEmail } = require('../config/email');

const router = express.Router();

router.use(protect);

/* ── GET /api/admin/overview ── */
router.get('/overview', staffOrAdmin, async (req, res) => {
  try {
    const [totalListings, activeListings, totalUsers, totalCategories, featuredListings] =
      await Promise.all([
        Listing.countDocuments(),
        Listing.countDocuments({ active: true }),
        User.countDocuments(),
        Category.countDocuments({ isActive: true }),
        Listing.countDocuments({ featured: true, active: true }),
      ]);

    const recentListings = await Listing.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('seller', 'name')
      .lean();

    res.json({
      success: true,
      overview: {
        totalListings,
        activeListings,
        inactiveListings: totalListings - activeListings,
        totalUsers,
        totalCategories,
        featuredListings,
      },
      recentListings,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── GET /api/admin/listings ── */
router.get('/listings', staffOrAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 20, search, category, active } = req.query;
    const filter = {};
    if (category && category !== 'all') filter.category = category;
    if (active !== undefined && active !== '') filter.active = active === 'true';
    if (search) filter.$text = { $search: search };

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Listing.countDocuments(filter);
    const listings = await Listing.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .populate('seller', 'name email phone')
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

/* ── PATCH /api/admin/listings/:id ── */
router.patch('/listings/:id', hasPermission('listings.edit'), async (req, res) => {
  try {
    const allowed = ['active', 'featured', 'verified', 'sold'];
    const updates = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    const listing = await Listing.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found.' });
    res.json({ success: true, listing });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});


/* ── DELETE /api/admin/listings/:id ── */
router.delete('/listings/:id', hasPermission('listings.delete'), async (req, res) => {
  try {
    const listing = await Listing.findByIdAndDelete(req.params.id);
    if (!listing) return res.status(404).json({ success: false, message: 'Listing not found.' });
    res.json({ success: true, message: 'Listing deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});


/* ── GET /api/admin/users ── */
router.get('/users', hasPermission('users.view'), async (req, res) => {
  try {
    const { page = 1, limit = 20, search, role } = req.query;
    const filter = {};
    if (role && role !== 'all') filter.role = role;
    if (search) {
      filter.$or = [
        { name:  new RegExp(search, 'i') },
        { email: new RegExp(search, 'i') },
        { phone: new RegExp(search, 'i') },
      ];
    }

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await User.countDocuments(filter);
    const users = await User.find(filter)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit))
      .lean();

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit)),
      users,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── POST /api/admin/users ── */
router.post('/users', adminOnly, async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    if (!name?.trim())                          return res.status(400).json({ success: false, message: 'Name is required.' });
    if (!email?.trim())                         return res.status(400).json({ success: false, message: 'Email is required.' });
    if (!password || password.length < 6)       return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });

    const allowed  = ['buyer', 'seller', 'admin', 'staff'];
    const userRole = allowed.includes(role) ? role : 'staff';

    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) return res.status(400).json({ success: false, message: 'A user with this email already exists.' });

    const user = await User.create({ name: name.trim(), email: email.toLowerCase().trim(), password, role: userRole });
    res.status(201).json({ success: true, user });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

/* ── PATCH /api/admin/users/:id ── */
router.patch('/users/:id', hasPermission('users.edit'), async (req, res) => {
  try {
    const allowed = ['role', 'isActive', 'verified', 'name', 'email', 'phone', 'city', 'permissions'];
    const updates = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    const user = await User.findByIdAndUpdate(req.params.id, updates, { new: true }).select('-password');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, user });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

/* ── DELETE /api/admin/users/:id ── */
router.delete('/users/:id', hasPermission('users.delete'), async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.json({ success: true, message: 'User deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── GET /api/admin/categories ── */
router.get('/categories', staffOrAdmin, async (req, res) => {
  try {
    const categories = await Category.find().sort({ label: 1 }).lean();
    res.json({ success: true, categories });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── POST /api/admin/categories/seed-defaults ── */
router.post('/categories/seed-defaults', hasPermission('categories.manage'), async (req, res) => {
  try {
    const path = require('path');
    const categoriesData = require(path.join(__dirname, '../../clients/src/data/categories.json'));
    let inserted = 0, updated = 0;
    for (const c of categoriesData) {
      const existing = await Category.findOne({ slug: c.id });
      await Category.findOneAndUpdate(
        { slug: c.id },
        {
          slug:          c.id,
          label:         c.label,
          group:         c.group         || '',
          icon:          c.icon          || '',
          description:   c.description   || '',
          color:         c.color         || '',
          borderColor:   c.borderColor   || '',
          count:         c.count         || 0,
          priceRange:    c.priceRange    || '',
          subcategories: c.subcategories || [],
          isActive:      true,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
      if (!existing) inserted++; else updated++;
    }
    res.json({ success: true, message: `${inserted} inserted, ${updated} updated.`, total: categoriesData.length });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── POST /api/admin/categories ── */
router.post('/categories', hasPermission('categories.manage'), async (req, res) => {
  try {
    const category = await Category.create(req.body);
    res.status(201).json({ success: true, category });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

/* ── PATCH /api/admin/categories/:id ── */
router.patch('/categories/:id', hasPermission('categories.manage'), async (req, res) => {
  try {
    const allowed = ['isActive', 'label', 'group', 'description', 'icon', 'color', 'borderColor', 'subcategories', 'priceRange'];
    const updates = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    const category = await Category.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!category) return res.status(404).json({ success: false, message: 'Category not found.' });
    res.json({ success: true, category });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

/* ── DELETE /api/admin/categories/:id ── */
router.delete('/categories/:id', hasPermission('categories.manage'), async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ success: false, message: 'Category not found.' });
    res.json({ success: true, message: 'Category deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── GET /api/admin/geocode?q=Hyderabad ── */
router.get('/geocode', staffOrAdmin, async (req, res) => {
  try {
    const { q } = req.query;
    if (!q?.trim()) return res.status(400).json({ success: false, message: 'Query is required.' });

    const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=6&addressdetails=1&countrycodes=in`;
    const resp = await fetch(url, {
      headers: {
        'User-Agent': 'EScrapBazar/1.0 (escrapbazar.in)',
        'Accept-Language': 'en',
      },
    });
    const data = await resp.json();

    const results = data.map(r => {
      const addr = r.address || {};
      return {
        formatted: r.display_name,
        name:    addr.city || addr.town || addr.village || addr.county || addr.state_district || r.display_name.split(',')[0].trim(),
        state:   addr.state || '',
        country: addr.country || 'India',
        lat:     parseFloat(r.lat),
        lng:     parseFloat(r.lon),
        placeId: r.place_id?.toString() || '',
      };
    });

    res.json({ success: true, results });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── GET /api/admin/locations ── */
router.get('/locations', staffOrAdmin, async (req, res) => {
  try {
    const { search, type, active } = req.query;
    const filter = {};
    if (type   && type   !== 'all') filter.type     = type;
    if (active !== undefined && active !== '') filter.isActive = active === 'true';
    if (search) filter.$or = [
      { name:  new RegExp(search, 'i') },
      { state: new RegExp(search, 'i') },
    ];
    const locations = await City.find(filter).sort({ name: 1 }).lean();
    res.json({ success: true, locations });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── POST /api/admin/locations ── */
router.post('/locations', hasPermission('locations.manage'), async (req, res) => {
  try {
    const location = await City.create(req.body);
    res.status(201).json({ success: true, location });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

/* ── PATCH /api/admin/locations/:id ── */
router.patch('/locations/:id', hasPermission('locations.manage'), async (req, res) => {
  try {
    const allowed = ['name', 'state', 'type', 'isActive', 'lat', 'lng', 'placeId'];
    const updates = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
    const location = await City.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!location) return res.status(404).json({ success: false, message: 'Location not found.' });
    res.json({ success: true, location });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

/* ── DELETE /api/admin/locations/:id ── */
router.delete('/locations/:id', hasPermission('locations.manage'), async (req, res) => {
  try {
    const location = await City.findByIdAndDelete(req.params.id);
    if (!location) return res.status(404).json({ success: false, message: 'Location not found.' });
    res.json({ success: true, message: 'Location deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── GET /api/admin/sell-requests ── */
router.get('/sell-requests', staffOrAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 10, search, status, sort = 'createdAt', sortDir = 'desc', category, city } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    if (category) filter.category = category;
    if (city) filter.city = new RegExp(city, 'i');
    if (search) {
      filter.$or = [
        { title: new RegExp(search, 'i') },
        { city:  new RegExp(search, 'i') },
      ];
    }

    const ALLOWED_SORTS = ['createdAt', 'price', 'title'];
    const sortField = ALLOWED_SORTS.includes(sort) ? sort : 'createdAt';
    const sortOrder = sortDir === 'asc' ? 1 : -1;

    const skip     = (Number(page) - 1) * Number(limit);
    const total    = await SellRequest.countDocuments(filter);
    const requests = await SellRequest.find(filter)
      .sort({ [sortField]: sortOrder })
      .skip(skip)
      .limit(Number(limit))
      .populate('seller', 'name email phone verified')
      .lean();

    res.json({
      success: true,
      total,
      page:  Number(page),
      pages: Math.ceil(total / Number(limit)),
      requests,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── PATCH /api/admin/sell-requests/:id ── */
router.patch('/sell-requests/:id', hasPermission('sell_requests.edit'), async (req, res) => {
  try {
    const allowed = ['status', 'adminNote'];
    const updates = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    const prevReq = await SellRequest.findById(req.params.id).select('status').lean();
    if (!prevReq) return res.status(404).json({ success: false, message: 'Sell request not found.' });

    const sellReq = await SellRequest.findByIdAndUpdate(req.params.id, updates, { new: true })
      .populate('seller', 'name email');

    const toEmail = sellReq.seller?.email || sellReq.email;
    const emailPayload = {
      to:        toEmail,
      name:      sellReq.name || sellReq.seller?.name || 'Seller',
      title:     sellReq.title,
      category:  sellReq.category,
      price:     sellReq.price,
      unit:      sellReq.unit,
      city:      sellReq.city,
      adminNote: sellReq.adminNote || '',
    };

    if (toEmail) {
      if (updates.status === 'completed' && prevReq.status !== 'completed') {
        sendApprovalEmail(emailPayload).catch(err => console.error('Approval email failed:', err.message));
      } else if (updates.status === 'rejected' && prevReq.status !== 'rejected') {
        sendRejectionEmail(emailPayload).catch(err => console.error('Rejection email failed:', err.message));
      }
    }

    res.json({ success: true, request: sellReq });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

/* ── DELETE /api/admin/sell-requests/:id ── */
router.delete('/sell-requests/:id', hasPermission('sell_requests.delete'), async (req, res) => {
  try {
    const sellReq = await SellRequest.findByIdAndDelete(req.params.id);
    if (!sellReq) return res.status(404).json({ success: false, message: 'Sell request not found.' });
    res.json({ success: true, message: 'Sell request deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── PATCH /api/admin/sell-requests/:id/toggle-recent ── */
router.patch('/sell-requests/:id/toggle-recent', hasPermission('sell_requests.edit'), async (req, res) => {
  try {
    const existing = await SellRequest.findById(req.params.id).select('showInRecent').lean();
    if (!existing) return res.status(404).json({ success: false, message: 'Sell request not found.' });
    const newVal = !existing.showInRecent;
    await SellRequest.findByIdAndUpdate(req.params.id, { showInRecent: newVal });
    res.json({ success: true, showInRecent: newVal });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── GET /api/admin/service-areas ── */
router.get('/service-areas', staffOrAdmin, async (req, res) => {
  try {
    const areas = await ServiceArea.find().sort({ createdAt: 1 }).lean();
    res.json({ success: true, serviceAreas: areas });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── POST /api/admin/service-areas ── */
router.post('/service-areas', hasPermission('service_areas.manage'), async (req, res) => {
  try {
    const { name, lat, lng, radiusKm, district, state } = req.body;
    if (!name?.trim())           return res.status(400).json({ success: false, message: 'Name is required.' });
    if (lat == null || lng == null) return res.status(400).json({ success: false, message: 'Latitude and longitude are required.' });
    const area = await ServiceArea.create({
      name: name.trim(),
      lat:  Number(lat),
      lng:  Number(lng),
      radiusKm: radiusKm ? Number(radiusKm) : 40,
      district: district?.trim() || '',
      state:    state?.trim()    || '',
    });
    res.status(201).json({ success: true, serviceArea: area });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

/* ── PATCH /api/admin/service-areas/:id ── */
router.patch('/service-areas/:id', hasPermission('service_areas.manage'), async (req, res) => {
  try {
    const allowed = ['name', 'lat', 'lng', 'radiusKm', 'district', 'state', 'isActive'];
    const updates = {};
    allowed.forEach(f => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });
    if (updates.lat)      updates.lat      = Number(updates.lat);
    if (updates.lng)      updates.lng      = Number(updates.lng);
    if (updates.radiusKm) updates.radiusKm = Number(updates.radiusKm);
    const area = await ServiceArea.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!area) return res.status(404).json({ success: false, message: 'Service area not found.' });
    res.json({ success: true, serviceArea: area });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

/* ── DELETE /api/admin/service-areas/:id ── */
router.delete('/service-areas/:id', hasPermission('service_areas.manage'), async (req, res) => {
  try {
    const area = await ServiceArea.findByIdAndDelete(req.params.id);
    if (!area) return res.status(404).json({ success: false, message: 'Service area not found.' });
    res.json({ success: true, message: 'Service area deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── GET /api/admin/notifications ── */
router.get('/notifications', staffOrAdmin, async (req, res) => {
  try {
    const notifications = await AdminNotification.find()
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();
    const unreadCount = await AdminNotification.countDocuments({ read: false });
    res.json({ success: true, notifications, unreadCount });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── PATCH /api/admin/notifications/:id/read ── */
router.patch('/notifications/:id/read', staffOrAdmin, async (req, res) => {
  try {
    await AdminNotification.findByIdAndUpdate(req.params.id, { read: true });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── PATCH /api/admin/notifications/read-all ── */
router.patch('/notifications/read-all', staffOrAdmin, async (req, res) => {
  try {
    await AdminNotification.updateMany({ read: false }, { read: true });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
