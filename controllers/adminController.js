const ServiceRequest = require('../models/ServiceRequest');
const User = require('../models/User');
const Notification = require('../models/Notification');
const Mechanic = require('../models/Mechanic');
const APIFeatures = require('../utils/apiFeatures');
const emailService = require('../services/emailService');

exports.getAllServices = async (req, res, next) => {
  try {
    const features = new APIFeatures(ServiceRequest.find().populate('userId', 'name email phone').populate('assignedMechanicId', 'name'), req.query)
      .filter()
      .sort()
      .paginate();

    const services = await features.query;
    
    // Total count for pagination
    const totalFeatures = new APIFeatures(ServiceRequest.find(), req.query).filter();
    const total = await totalFeatures.query.countDocuments();

    res.status(200).json({ status: 'success', results: services.length, total, data: services });
  } catch (error) { next(error); }
};

exports.updateServiceStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const service = await ServiceRequest.findById(req.params.id);
    
    if (!service) return res.status(404).json({ status: 'fail', message: 'Service not found' });

    service.status = status;
    await service.save();

    const user = await User.findById(service.userId);
    
    await Notification.create({
      userId: user._id,
      title: `Service Update: ${status}`,
      message: `Your service request status is now: ${status}`,
      type: 'service_status',
      relatedId: service._id
    });

    if (status === 'Completed') {
      await emailService.sendServiceCompletedEmail(user, service);
    } else {
      await emailService.sendStatusUpdateEmail(user, service, status);
    }

    res.status(200).json({ status: 'success', data: service });
  } catch (error) { next(error); }
};

exports.assignMechanic = async (req, res, next) => {
  try {
    const { mechanicId } = req.body;
    const service = await ServiceRequest.findById(req.params.id);
    
    if (!service) return res.status(404).json({ status: 'fail', message: 'Service not found' });

    const mechanic = await User.findById(mechanicId);
    if (!mechanic || mechanic.role !== 'mechanic') {
      return res.status(400).json({ status: 'fail', message: 'Valid mechanic ID required' });
    }

    service.assignedMechanicId = mechanicId;
    service.status = 'Mechanic Assigned';
    await service.save();

    const user = await User.findById(service.userId);
    await emailService.sendStatusUpdateEmail(user, service, 'Mechanic Assigned');
    
    await Notification.create({
      userId: user._id,
      title: 'Mechanic Assigned',
      message: `A mechanic has been assigned to your service request.`,
      type: 'service_status',
      relatedId: service._id
    });

    res.status(200).json({ status: 'success', data: service });
  } catch (error) { next(error); }
};

exports.rejectService = async (req, res, next) => {
  try {
    const { rejectionReason } = req.body;
    const service = await ServiceRequest.findById(req.params.id);
    
    if (!service) return res.status(404).json({ status: 'fail', message: 'Service not found' });

    service.status = 'Cancelled';
    service.rejectionReason = rejectionReason;
    await service.save();

    const user = await User.findById(service.userId);
    await emailService.sendStatusUpdateEmail(user, service, 'Cancelled');
    
    await Notification.create({
      userId: user._id,
      title: 'Service Cancelled',
      message: `Your service request has been cancelled. Reason: ${rejectionReason}`,
      type: 'service_status',
      relatedId: service._id
    });

    res.status(200).json({ status: 'success', data: service });
  } catch (error) { next(error); }
};

exports.getAllUsers = async (req, res, next) => {
  try {
    const features = new APIFeatures(User.find({ role: { $ne: 'admin' } }).select('-passwordHash -otpCode -refreshTokenHash'), req.query)
      .filter()
      .sort()
      .paginate();

    const users = await features.query;
    const total = await User.countDocuments({ role: { $ne: 'admin' } });

    res.status(200).json({ status: 'success', results: users.length, total, data: users });
  } catch (error) { next(error); }
};

exports.toggleUserStatus = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ status: 'fail', message: 'User not found' });
    if (user.role === 'admin') return res.status(403).json({ status: 'fail', message: 'Cannot modify admin status' });

    user.isActive = !user.isActive;
    await user.save();

    res.status(200).json({ status: 'success', data: { id: user._id, isActive: user.isActive } });
  } catch (error) { next(error); }
};

exports.getAllMechanics = async (req, res, next) => {
  try {
    const mechanics = await Mechanic.find().populate('userId', 'name email phone profilePicUrl');
    res.status(200).json({ status: 'success', results: mechanics.length, data: mechanics });
  } catch (error) { next(error); }
};

exports.createMechanic = async (req, res, next) => {
  try {
    const { name, email, password, phone, specialization, experienceYears } = req.body;
    
    // Check if user exists
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ status: 'fail', message: 'Email already in use' });

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    
    user = await User.create({
      name, email, passwordHash, phone, role: 'mechanic', isEmailVerified: true
    });

    const mechanic = await Mechanic.create({
      userId: user._id, specialization, experienceYears
    });

    res.status(201).json({ status: 'success', data: mechanic });
  } catch (error) { next(error); }
};

exports.getAnalytics = async (req, res, next) => {
  try {
    // 1. Summary Counts
    const statusCounts = await ServiceRequest.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    const summary = { total: 0, pending: 0, accepted: 0, inProgress: 0, completed: 0, cancelled: 0 };
    statusCounts.forEach(item => {
      summary.total += item.count;
      if (['Requested'].includes(item._id)) summary.pending += item.count;
      else if (['Accepted', 'Mechanic Assigned'].includes(item._id)) summary.accepted += item.count;
      else if (['Repair Started', 'Vehicle Pickup', 'Ready for Delivery'].includes(item._id)) summary.inProgress += item.count;
      else if (['Completed'].includes(item._id)) summary.completed += item.count;
      else if (['Cancelled'].includes(item._id)) summary.cancelled += item.count;
    });

    // 2. Category Distribution
    const categoryDistribution = await ServiceRequest.aggregate([
      { $group: { _id: '$issueType', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    // 3. Top Mechanics
    const topMechanics = await Mechanic.find().populate('userId', 'name').sort('-completedJobsCount -rating').limit(5);
    const topMechanicsData = topMechanics.map(m => ({
      name: m.userId.name,
      completedJobs: m.completedJobsCount,
      avgRating: m.rating
    }));

    // 4. Monthly Revenue (mocked aggregation for past 12 months for brevity)
    const Invoice = require('../models/Invoice');
    const twelveMonthsAgo = new Date();
    twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 11);
    
    const revenueData = await Invoice.aggregate([
      { $match: { paymentStatus: 'paid', issuedAt: { $gte: twelveMonthsAgo } } },
      { $group: { 
          _id: { year: { $year: '$issuedAt' }, month: { $month: '$issuedAt' } }, 
          revenue: { $sum: '$totalAmount' } 
      }},
      { $sort: { '_id.year': 1, '_id.month': 1 } }
    ]);
    
    const monthlyRevenue = revenueData.map(item => {
      const date = new Date(item._id.year, item._id.month - 1);
      return { month: date.toLocaleString('default', { month: 'short', year: 'numeric' }), revenue: item.revenue };
    });

    // 5. Daily requests for past 30 days
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const dailyReqs = await ServiceRequest.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { 
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, 
          count: { $sum: 1 } 
      }},
      { $sort: { _id: 1 } }
    ]);
    const dailyRequests = dailyReqs.map(item => ({ date: item._id, count: item.count }));

    res.status(200).json({
      status: 'success',
      data: { summary, monthlyRevenue, categoryDistribution, dailyRequests, topMechanics: topMechanicsData }
    });
  } catch (error) { next(error); }
};
