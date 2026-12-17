require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const path       = require('path');
const connectDB  = require('./config/db');

/* ── Routes ── */
const authRoutes          = require('./routes/auth');
const listingRoutes       = require('./routes/listings');
const sellRequestRoutes   = require('./routes/sellRequests');
const userRoutes          = require('./routes/users');
const categoryRoutes      = require('./routes/categories');
const statsRoutes         = require('./routes/stats');
const cityRoutes          = require('./routes/cities');
const adminRoutes         = require('./routes/admin');
const uploadRoutes        = require('./routes/upload');
const serviceAreaRoutes   = require('./routes/serviceAreas');
const newsRoutes          = require('./routes/news');

/* ── Connect to MongoDB ── */
connectDB();

const app = express();

/* ── Global Middleware ── */
app.use(cors());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));

/* ── Static: uploaded media ── */
app.use('/media', express.static(path.join(__dirname, 'media')));

/* ── Request logger (dev) ── */
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});

/* ── API Routes ── */
app.use('/api/auth',          authRoutes);
app.use('/api/listings',      listingRoutes);
app.use('/api/sell-requests', sellRequestRoutes);
app.use('/api/users',      userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/stats',      statsRoutes);
app.use('/api/cities',     cityRoutes);
app.use('/api/admin',         adminRoutes);
app.use('/api/upload',        uploadRoutes);
app.use('/api/service-areas', serviceAreaRoutes);
app.use('/api/news',          newsRoutes);

/* ── Health check ── */
app.get('/api/health', (_req, res) => {
  res.json({ success: true, message: 'ScrapBazaar API is running 🚀', time: new Date() });
});

/* ── 404 handler ── */
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'Route not found.' });
});

/* ── Global error handler ── */
app.use((err, _req, res, _next) => {
  console.error('Unhandled error:', err.message);
  res.status(err.status || 500).json({ success: false, message: err.message || 'Server error.' });
});

/* ── Start ── */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`\n🚀 ScrapBazaar API running at http://localhost:${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/api/health\n`);
});
