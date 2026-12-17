const express  = require('express');
const News     = require('../models/News');
const { protect, staffOrAdmin, hasPermission } = require('../middleware/auth');

const router = express.Router();

/* ── GET /api/news  (public — ticker feed) ── */
router.get('/', async (req, res) => {
  try {
    const items = await News.find({ isActive: true })
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();
    res.json({ success: true, news: items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── GET /api/news/all  (staff/admin — all including inactive) ── */
router.get('/all', protect, staffOrAdmin, async (req, res) => {
  try {
    const items = await News.find()
      .sort({ sortOrder: 1, createdAt: -1 })
      .lean();
    res.json({ success: true, news: items });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

/* ── POST /api/news  (news.manage permission) ── */
router.post('/', protect, hasPermission('news.manage'), async (req, res) => {
  try {
    const { title, emoji, isActive, sortOrder } = req.body;
    if (!title?.trim()) return res.status(400).json({ success: false, message: 'Title is required.' });
    const item = await News.create({
      title: title.trim(),
      emoji: emoji?.trim() || '📰',
      isActive: isActive !== false,
      sortOrder: sortOrder != null ? Number(sortOrder) : 0,
    });
    res.status(201).json({ success: true, news: item });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

/* ── PATCH /api/news/:id  (news.manage permission) ── */
router.patch('/:id', protect, hasPermission('news.manage'), async (req, res) => {
  try {
    const { title, emoji, isActive, sortOrder } = req.body;
    const update = {};
    if (title     !== undefined) update.title     = title.trim();
    if (emoji     !== undefined) update.emoji     = emoji.trim() || '📰';
    if (isActive  !== undefined) update.isActive  = Boolean(isActive);
    if (sortOrder !== undefined) update.sortOrder = Number(sortOrder);
    const item = await News.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!item) return res.status(404).json({ success: false, message: 'News item not found.' });
    res.json({ success: true, news: item });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
});

/* ── DELETE /api/news/:id  (news.manage permission) ── */
router.delete('/:id', protect, hasPermission('news.manage'), async (req, res) => {
  try {
    const item = await News.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'News item not found.' });
    res.json({ success: true, message: 'Deleted.' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
