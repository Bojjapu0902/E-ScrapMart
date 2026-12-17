const mongoose = require('mongoose');

const serviceAreaSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true, trim: true },
    lat:      { type: Number, required: true },
    lng:      { type: Number, required: true },
    radiusKm: { type: Number, required: true, default: 40 },
    district: { type: String, default: '' },
    state:    { type: String, default: '' },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

serviceAreaSchema.index({ isActive: 1 });

module.exports = mongoose.model('ServiceArea', serviceAreaSchema);
