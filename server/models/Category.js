const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    slug:          { type: String, required: true, unique: true, lowercase: true },
    label:         { type: String, required: true },
    group:         { type: String, default: '' }, // "Computers & IT", "Mobile & Networking", etc.
    icon:          { type: String, default: '' },
    description:   { type: String, default: '' },

    /* Display helpers (Tailwind classes) */
    color:       { type: String, default: '' },
    borderColor: { type: String, default: '' },

    /* Stats */
    count:      { type: Number, default: 0 },
    priceRange: { type: String, default: '' },

    subcategories: [{ type: String }],
    isActive:      { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Category', categorySchema);
