const { validationResult } = require('express-validator');
const ServiceRequest = require('../models/ServiceRequest');
const Notification = require('../models/Notification');
const User = require('../models/User');
const emailService = require('../services/emailService');

exports.getMyServiceRequests = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = Math.min(parseInt(req.query.limit, 10) || 10, 50);
    const skip = (page - 1) * limit;

    const query = { userId: req.user.id };
    
    const requests = await ServiceRequest.find(query)
      .populate('carId', 'company model year')
      .populate('invoiceId', 'invoiceNumber totalAmount paymentStatus')
      .skip(skip)
      .limit(limit)
      .sort('-createdAt');
      
    const total = await ServiceRequest.countDocuments(query);

    res.status(200).json({ 
      status: 'success', 
      results: requests.length, 
      total,
      page,
      data: requests 
    });
  } catch (error) { next(error); }
};

exports.createServiceRequest = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ status: 'fail', errors: errors.array() });

    req.body.userId = req.user.id;
    const serviceRequest = await ServiceRequest.create(req.body);

    // Notifications
    await Notification.create({
      userId: req.user.id,
      title: 'Service Request Submitted',
      message: `Your service request for ${serviceRequest.issueType} has been received.`,
      type: 'service_status',
      relatedId: serviceRequest._id
    });

    await emailService.sendServiceSubmittedEmail(req.user, serviceRequest);
    await emailService.sendAdminNewRequestAlert(serviceRequest, req.user);

    res.status(201).json({ status: 'success', data: serviceRequest });
  } catch (error) { next(error); }
};

exports.getServiceRequest = async (req, res, next) => {
  try {
    const request = await ServiceRequest.findById(req.params.id)
      .populate('carId')
      .populate('assignedMechanicId', 'name phone')
      .populate('invoiceId');

    if (!request) return res.status(404).json({ status: 'fail', message: 'Request not found' });

    if (request.userId.toString() !== req.user.id && req.user.role !== 'admin' && req.user.role !== 'mechanic') {
      return res.status(403).json({ status: 'fail', message: 'Not authorized' });
    }

    res.status(200).json({ status: 'success', data: request });
  } catch (error) { next(error); }
};
