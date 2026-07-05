const Invoice = require('../models/Invoice');
const ServiceRequest = require('../models/ServiceRequest');
const User = require('../models/User');
const Notification = require('../models/Notification');
const generateInvoiceNumber = require('../utils/generateInvoiceNumber');
const invoicePdfService = require('../services/invoicePdfService');
const emailService = require('../services/emailService');

exports.createInvoice = async (req, res, next) => {
  try {
    const { serviceRequestId, lineItems } = req.body;
    
    const service = await ServiceRequest.findById(serviceRequestId);
    if (!service) return res.status(404).json({ status: 'fail', message: 'Service request not found' });
    
    const user = await User.findById(service.userId);

    let subtotal = 0;
    lineItems.forEach(item => {
      item.total = item.qty * item.unitPrice;
      subtotal += item.total;
    });

    const taxRate = 18; // 18% GST for example
    const taxAmount = (subtotal * taxRate) / 100;
    const totalAmount = subtotal + taxAmount;

    const invoiceNumber = await generateInvoiceNumber();

    const invoice = await Invoice.create({
      invoiceNumber,
      serviceRequestId,
      userId: user._id,
      lineItems,
      subtotal,
      taxRate,
      taxAmount,
      totalAmount
    });

    // Link invoice to service
    service.invoiceId = invoice._id;
    await service.save();

    // Generate PDF and upload
    const pdfUrl = await invoicePdfService.generateAndUploadPDF(invoice, user);
    invoice.pdfUrl = pdfUrl;
    await invoice.save();

    // Send Notification & Email
    await Notification.create({
      userId: user._id,
      title: 'Invoice Generated',
      message: `Invoice ${invoiceNumber} for your service has been generated. Amount: INR ${totalAmount}`,
      type: 'invoice',
      relatedId: invoice._id
    });

    await emailService.sendInvoiceEmail(user, invoice, pdfUrl);

    res.status(201).json({ status: 'success', data: invoice });
  } catch (error) { next(error); }
};

exports.getMyInvoices = async (req, res, next) => {
  try {
    const invoices = await Invoice.find({ userId: req.user.id })
      .populate('serviceRequestId', 'issueType status')
      .sort('-createdAt');
    res.status(200).json({ status: 'success', results: invoices.length, data: invoices });
  } catch (error) { next(error); }
};

exports.getInvoicePdf = async (req, res, next) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return res.status(404).json({ status: 'fail', message: 'Invoice not found' });
    
    if (invoice.userId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ status: 'fail', message: 'Not authorized' });
    }

    if (!invoice.pdfUrl) return res.status(404).json({ status: 'fail', message: 'PDF not generated yet' });

    // Redirecting to Cloudinary URL for download/view
    res.redirect(invoice.pdfUrl);
  } catch (error) { next(error); }
};
