const jwt  = require('jsonwebtoken');
const User = require('../models/User');

/* ── Protect route – require valid JWT ── */
exports.protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ success: false, message: 'Not authenticated. Please log in.' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = await User.findById(decoded.id);
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'User no longer exists.' });
    }
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }
};

/* ── Optional auth – attaches user if token present, continues regardless ── */
exports.optionalAuth = async (req, res, next) => {
  let token;
  if (req.headers.authorization?.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (token) {
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id);
    } catch { /* ignore */ }
  }
  next();
};

/* ── Admin only ── */
exports.adminOnly = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Admin access required.' });
  }
  next();
};

/* ── Staff or admin (view-only panel access) ── */
exports.staffOrAdmin = (req, res, next) => {
  if (!['admin', 'staff'].includes(req.user?.role)) {
    return res.status(403).json({ success: false, message: 'Admin access required.' });
  }
  next();
};

/* ── Permission-based: admin always passes; staff needs the specific perm ── */
exports.hasPermission = (perm) => (req, res, next) => {
  if (req.user?.role === 'admin') return next();
  if (req.user?.role === 'staff' && req.user?.permissions?.includes(perm)) return next();
  return res.status(403).json({ success: false, message: 'You do not have permission to perform this action.' });
};
