const mongoose = require('mongoose');

const newsSchema = new mongoose.Schema(
  {
    title:     { type: String, required: true, trim: true, maxlength: 200 },
    emoji:     { type: String, default: '📰', trim: true },
    isActive:  { type: Boolean, default: true },
    sortOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

newsSchema.index({ isActive: 1, sortOrder: 1, createdAt: -1 });

module.exports = mongoose.model('News', newsSchema);
