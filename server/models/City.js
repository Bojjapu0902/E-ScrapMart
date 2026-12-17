const mongoose = require('mongoose');

const citySchema = new mongoose.Schema(
  {
    name:     { type: String, required: true, unique: true, trim: true },
    state:    { type: String, default: '' },
    type:     { type: String, enum: ['city', 'state'], default: 'city' },
    isActive: { type: Boolean, default: true },
    lat:      { type: Number, default: null },
    lng:      { type: Number, default: null },
    placeId:  { type: String, default: '' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('City', citySchema);
