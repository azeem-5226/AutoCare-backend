const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  phone: { type: String, match: /^[6-9]\d{9}$/ },
  address: { type: String, maxlength: 250 },
  passwordHash: { type: String, required: true, select: false },
  role: { type: String, enum: ['user', 'admin', 'mechanic'], default: 'user' },
  profilePicUrl: String,
  profilePicPublicId: String,
  isEmailVerified: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  otpCode: { type: String, select: false },
  otpExpiry: { type: Date, select: false },
  refreshTokenHash: { type: String, select: false },
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
