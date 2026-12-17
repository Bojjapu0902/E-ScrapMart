const mongoose = require('mongoose');

const sellRequestSchema = new mongoose.Schema(
  {
    /* ── Seller (authenticated user) ── */
    seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

    /* ── Step 1: Category ── */
    category:    { type: String, required: true, trim: true },
    subcategory: { type: String, default: '' },

    /* ── Step 2: Details ── */
    title:       { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true },
    price:       { type: Number, required: true, min: 0 },
    unit:        { type: String, enum: ['kg', 'piece', 'lot', 'tonne', 'litre', 'metre'], default: 'kg' },
    weight:      { type: String, default: '' },   // total available quantity
    minOrder:    { type: String, default: '' },   // minimum order
    condition:   { type: String, enum: ['Working', 'Minor Issue', 'Major Issue', 'Not Working', 'For Parts'], default: 'Working' },

    /* ── Step 3: Media ── */
    images: [{ type: String }],

    /* ── Step 4: Contact ── */
    name:   { type: String, required: true, trim: true },   // contact name
    phone:  { type: String, required: true },               // contact phone (10-digit)
    email:  { type: String, default: '' },                  // contact email (optional)
    city:    { type: String, required: true },
    area:    { type: String, default: '' },
    address: { type: String, default: '' },  // full street address
    pincode: { type: String, default: '' },  // 6-digit India postal code
    lat:     { type: Number, default: null },
    lng:     { type: Number, default: null },
    pickup:  { type: String, enum: ['Pickup Only', 'Delivery Available', 'Both'], default: 'Pickup Only' },

    /* ── Homepage feature ── */
    showInRecent: { type: Boolean, default: false },

    /* ── Admin workflow ── */
    status: {
      type: String,
      enum: ['new', 'pending', 'completed', 'rejected'],
      default: 'new',
    },
    adminNote: { type: String, default: '' },
  },
  { timestamps: true }
);

/* Indexes for common admin queries */
sellRequestSchema.index({ status: 1, createdAt: -1 });
sellRequestSchema.index({ seller: 1 });
sellRequestSchema.index({ city: 1 });
sellRequestSchema.index({ category: 1 });

module.exports = mongoose.model('SellRequest', sellRequestSchema);
