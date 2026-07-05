const mongoose = require('mongoose');

const serviceRequestSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  carId: { type: mongoose.Schema.Types.ObjectId, ref: 'Car' },
  ownerName: String,
  phone: String,
  email: String,
  address: String,
  issueType: { 
    type: String, 
    enum: ['Engine', 'Brake', 'Tyre', 'AC', 'Battery', 'Oil Change', 'Accident Repair', 'Painting', 'Other'] 
  },
  problemDescription: { type: String, minlength: 20, maxlength: 1000 },
  images: [String],
  imagePublicIds: [String],
  preferredDate: Date,
  pickupRequired: { type: Boolean, default: false },
  status: { 
    type: String, 
    enum: ['Requested', 'Accepted', 'Mechanic Assigned', 'Vehicle Pickup', 'Repair Started', 'Repair Completed', 'Ready for Delivery', 'Completed', 'Cancelled'], 
    default: 'Requested' 
  },
  assignedMechanicId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  adminNotes: String,
  rejectionReason: String,
  invoiceId: { type: mongoose.Schema.Types.ObjectId, ref: 'Invoice' },
}, { timestamps: true });

module.exports = mongoose.model('ServiceRequest', serviceRequestSchema);
