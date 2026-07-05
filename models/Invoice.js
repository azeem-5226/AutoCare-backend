const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
  invoiceNumber: { type: String, unique: true },
  serviceRequestId: { type: mongoose.Schema.Types.ObjectId, ref: 'ServiceRequest' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  lineItems: [{ 
    description: String, 
    qty: Number, 
    unitPrice: Number, 
    total: Number 
  }],
  subtotal: Number,
  taxRate: { type: Number, default: 18 },
  taxAmount: Number,
  totalAmount: Number,
  paymentStatus: { type: String, enum: ['pending', 'paid'], default: 'pending' },
  paymentMethod: { type: String, enum: ['cash', 'upi', 'card', 'razorpay'] },
  pdfUrl: String,
  issuedAt: { type: Date, default: Date.now },
  paidAt: Date
}, { timestamps: true });

module.exports = mongoose.model('Invoice', invoiceSchema);
