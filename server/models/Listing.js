const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema(
  {
    /* ── Core ── */
    title:       { type: String, required: true, trim: true, maxlength: 120 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },

    /* ── Classification ── */
    category:    { type: String, required: true, trim: true },
    subcategory: { type: String, default: '' },
    tags:        [{ type: String, lowercase: true }],

    /* ── Pricing ── */
    price: { type: Number, required: true, min: 0 },
    unit:  {
      type: String,
      enum: ['kg', 'piece', 'lot', 'tonne', 'litre', 'metre'],
      default: 'kg',
    },

    /* ── Quantity ── */
    weight:   { type: String, default: '' },  // "50 kg"
    minOrder: { type: String, default: '' },  // "10 kg"

    /* ── Condition ── */
    condition: {
      type: String,
      enum: [
        'Working', 'Minor Issue', 'Major Issue', 'Not Working', 'For Parts',
        'Used', 'Scrap', 'Broken', 'Like New',
      ],
      default: 'Working',
    },

    /* ── Location ── */
    city:  { type: String, required: true },
    area:  { type: String, default: '' },
    state: { type: String, default: '' },

    /* ── Media ── */
    images: [{ type: String }],

    /* ── Relations ── */
    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    /* ── Flags ── */
    featured: { type: Boolean, default: false },
    verified: { type: Boolean, default: false },
    active:   { type: Boolean, default: true },
    sold:     { type: Boolean, default: false },

    /* ── Engagement ── */
    views:      { type: Number, default: 0 },
    savedCount: { type: Number, default: 0 },

    /* ── Dates ── */
    postedDate:  { type: Date, default: Date.now },
    expiresAt:   { type: Date }, // optional expiry

    /* ── Legacy seed field ── */
    legacyId: { type: Number, index: true }, // original numeric id from JSON
  },
  { timestamps: true }
);

/* Full-text search index */
listingSchema.index({ title: 'text', description: 'text', tags: 'text' });

/* Compound indexes for common queries */
listingSchema.index({ category: 1, active: 1, postedDate: -1 });
listingSchema.index({ city: 1, active: 1 });
listingSchema.index({ seller: 1 });
listingSchema.index({ featured: 1, active: 1 });

module.exports = mongoose.model('Listing', listingSchema);
