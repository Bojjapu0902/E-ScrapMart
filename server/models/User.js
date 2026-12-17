const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    /* ── Identity ── */
    name:     { type: String, required: true, trim: true },
    email:    { type: String, unique: true, sparse: true, lowercase: true, trim: true },
    phone:    { type: String, unique: true, sparse: true, trim: true },
    password: { type: String, select: false }, // hashed, not returned by default

    /* ── Profile ── */
    avatar:   { type: String, default: null },
    city:     { type: String, default: '' },
    bio:      { type: String, default: '' },

    /* ── Platform stats ── */
    rating:        { type: Number, default: 0, min: 0, max: 5 },
    reviews:       { type: Number, default: 0 },
    totalListings: { type: Number, default: 0 },
    soldCount:     { type: Number, default: 0 },

    /* ── OAuth / verification ── */
    googleId:      { type: String, sparse: true },
    phoneVerified: { type: Boolean, default: false },

    /* ── Password reset ── */
    resetPasswordToken:   { type: String },
    resetPasswordExpires: { type: Date },

    /* ── Status ── */
    verified: { type: Boolean, default: false },
    role:     { type: String, enum: ['buyer', 'seller', 'admin', 'staff'], default: 'seller' },
    isActive:    { type: Boolean, default: true },
    permissions: [{ type: String }],

    /* ── Legacy / seed field ── */
    legacyId: { type: String, index: true }, // original "user1"…"user13" id from JSON
    since:    { type: String },              // join year e.g. "2021"
  },
  { timestamps: true }
);

/* Hash password before save */
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

/* Instance method – compare password */
userSchema.methods.comparePassword = async function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

/* Remove sensitive fields from JSON output */
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
