const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  company: { type: String, required: true },
  model: { type: String, required: true },
  year: { type: Number, min: 1990 },
  fuelType: { type: String, enum: ['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid'] },
  transmission: { type: String, enum: ['Manual', 'Automatic', 'AMT', 'CVT', 'DCT'] },
  mileage: Number,
  photos: [String],
  photoPublicIds: [String],
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Car', carSchema);
