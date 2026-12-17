const express              = require('express');
const SellRequest          = require('../models/SellRequest');
const AdminNotification    = require('../models/AdminNotification');
const User                 = require('../models/User');
const { protect }          = require('../middleware/auth');
const { sendNewPostAdminEmail } = require('../config/email');

const router = express.Router();

/* ── POST /api/sell-requests  (auth required) ── */
router.post('/', protect, async (req, res) => {
  try {
    const {
      category, subcategory,
      title, description, price, unit, weight, minOrder, condition,
      images,
      name, phone, email, city, area, address, pincode, lat, lng, pickup,
    } = req.body;

    /* Validate required fields */
    const errs = [];
    if (!category)                          errs.push('Category is required.');
    if (!title?.trim())                     errs.push('Title is required.');
    if (!description?.trim())               errs.push('Description is required.');
    if (price === undefined || price === '') errs.push('Price is required.');
    if (!name?.trim())                      errs.push('Contact name is required.');
    if (!phone || String(phone).replace(/\D/g, '').length < 10) errs.push('Valid 10-digit phone number is required.');
    if (!city)                              errs.push('City is required.');
    if (errs.length) return res.status(400).json({ success: false, message: errs.join(' ') });

    const sellRequest = await SellRequest.create({
      seller:      req.user._id,
      category,
      subcategory: subcategory  || '',
      title:       title.trim(),
      description: description.trim(),
      price:       Number(price),
      unit:        unit      || 'kg',
      weight:      weight    || '',
      minOrder:    minOrder  || '',
      condition:   condition || 'Working',
      images:      Array.isArray(images) ? images : [],
      name:        name.trim(),
      phone:       String(phone).replace(/\D/g, ''),
      email:       email  || '',
      city,
      area:        area    || '',
      address:     address || '',
      pincode:     pincode ? String(pincode).replace(/\D/g, '').slice(0, 6) : '',
      lat:         lat    != null ? Number(lat)  : null,
      lng:         lng    != null ? Number(lng)  : null,
      pickup:      pickup || 'Pickup Only',
    });

    res.status(201).json({ success: true, sellRequest });

    /* Fire-and-forget: notify all admin & staff users */
    User.find({ role: { $in: ['admin', 'staff'] } }).select('email').lean()
      .then(admins => {
        const emails = admins.map(a => a.email).filter(Boolean);
        if (emails.length) {
          return sendNewPostAdminEmail({
            to:          emails,
            sellerName:  name.trim(),
            sellerPhone: String(phone).replace(/\D/g, ''),
            sellerEmail: email || '',
            title:       title.trim(),
            category,
            price:       Number(price),
            unit:        unit || 'kg',
            city,
          });
        }
      })
      .catch(err => console.error('Admin notification email failed:', err.message));
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

/* ── GET /api/sell-requests/recent  (public — homepage feed) ── */
router.get('/recent', async (req, res) => {
  try {
    const requests = await SellRequest.find({ status: 'completed', showInRecent: true })
      .populate('seller', 'name')
      .sort({ updatedAt: -1 })
      .limit(12)
      .lean();
    res.json({ success: true, requests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── GET /api/sell-requests/my  (auth required — user's own requests) ── */
router.get('/my', protect, async (req, res) => {
  try {
    const requests = await SellRequest.find({ seller: req.user._id })
      .sort({ createdAt: -1 })
      .lean();
    res.json({ success: true, requests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── PATCH /api/sell-requests/:id  (auth required — owner only, pre-admin action) ── */
router.patch('/:id', protect, async (req, res) => {
  try {
    const sellReq = await SellRequest.findById(req.params.id);
    if (!sellReq) return res.status(404).json({ success: false, message: 'Post not found.' });
    if (sellReq.seller.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not authorised.' });
    if (!['new', 'pending'].includes(sellReq.status))
      return res.status(400).json({ success: false, message: 'Post cannot be edited after admin has taken action.' });

    const EDITABLE = ['title', 'description', 'price', 'unit', 'weight', 'minOrder', 'condition', 'city', 'area', 'address', 'pincode', 'pickup', 'images'];
    const update = {};
    for (const key of EDITABLE) {
      if (req.body[key] !== undefined) update[key] = req.body[key];
    }
    if (update.price !== undefined) update.price = Number(update.price);

    const updated = await SellRequest.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    res.json({ success: true, sellRequest: updated });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

/* ── DELETE /api/sell-requests/:id  (auth required — owner only) ── */
router.delete('/:id', protect, async (req, res) => {
  try {
    const sellReq = await SellRequest.findById(req.params.id).populate('seller', 'name');
    if (!sellReq) return res.status(404).json({ success: false, message: 'Post not found.' });
    if (sellReq.seller._id.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Not authorised.' });

    const wasApproved = sellReq.status === 'completed';

    await sellReq.deleteOne();

    /* If the post was approved, create an admin notification */
    if (wasApproved) {
      AdminNotification.create({
        type:    'user_deleted_approved_post',
        title:   'Approved Post Deleted by User',
        message: `${sellReq.seller.name} deleted their approved listing: "${sellReq.title}"`,
        data: {
          sellerName:    sellReq.seller.name,
          sellerPhone:   sellReq.phone,
          sellerId:      sellReq.seller._id,
          title:         sellReq.title,
          category:      sellReq.category,
          price:         sellReq.price,
          unit:          sellReq.unit,
          city:          sellReq.city,
          deletedAt:     new Date(),
        },
      }).catch(err => console.error('Admin notification create failed:', err.message));
    }

    res.json({ success: true, message: 'Post deleted successfully.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
