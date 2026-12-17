const mongoose = require('mongoose');

const adminNotificationSchema = new mongoose.Schema(
  {
    type:    { type: String, default: 'user_deleted_approved_post' },
    title:   { type: String, required: true },
    message: { type: String, required: true },
    data:    { type: mongoose.Schema.Types.Mixed, default: {} },
    read:    { type: Boolean, default: false },
  },
  { timestamps: true }
);

adminNotificationSchema.index({ read: 1, createdAt: -1 });

module.exports = mongoose.model('AdminNotification', adminNotificationSchema);
