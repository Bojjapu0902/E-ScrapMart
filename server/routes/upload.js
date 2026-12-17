const express = require('express');
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');
const { protect } = require('../middleware/auth');

const router = express.Router();

const MEDIA_DIR = path.join(__dirname, '..', 'media');

const ALLOWED_CATEGORIES = [
  'metal', 'plastic', 'paper', 'ewaste',
  'glass', 'wood', 'rubber', 'textiles',
];

const ALLOWED_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];

const storage = multer.diskStorage({
  destination: (req, _file, cb) => {
    // Prefer query param (always available before multer parses the body)
    const raw = req.query.category || req.body.category;
    const category = ALLOWED_CATEGORIES.includes(raw) ? raw : 'general';
    const dir = path.join(MEDIA_DIR, category);
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    const ext  = path.extname(file.originalname).toLowerCase();
    const name = `${Date.now()}-${Math.random().toString(36).slice(2)}${ext}`;
    cb(null, name);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB per file
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_TYPES.includes(file.mimetype)) cb(null, true);
    else cb(new Error('Only JPEG, PNG and WEBP images are allowed.'));
  },
});

/* POST /api/upload?category=metal
   Query param: category (e.g. "metal") — determines the subfolder under /media
   FormData:    images : File[] (up to 5)
   Returns: { success: true, urls: ['http://localhost:5000/media/metal/abc.jpg', ...] }
*/
router.post('/', protect, upload.array('images', 5), (req, res) => {
  if (!req.files || req.files.length === 0)
    return res.status(400).json({ success: false, message: 'No images uploaded.' });

  const base = process.env.SERVER_URL || `http://localhost:${process.env.PORT || 5000}`;
  const urls = req.files.map(f => {
    const folder = path.basename(f.destination); // 'metal', 'plastic', etc.
    return `${base}/media/${folder}/${f.filename}`;
  });

  res.json({ success: true, urls });
});

/* Multer error handler */
router.use((err, _req, res, _next) => {
  const msg = err instanceof multer.MulterError || err.message
    ? err.message
    : 'Upload failed.';
  res.status(400).json({ success: false, message: msg });
});

module.exports = router;
