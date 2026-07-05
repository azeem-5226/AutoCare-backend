const mongoose = require('mongoose');

const mechanicSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  specialization: [String],
  experienceYears: Number,
  rating: { type: Number, default: 0 },
  completedJobsCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Mechanic', mechanicSchema);
