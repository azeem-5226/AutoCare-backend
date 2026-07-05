const Review = require('../models/Review');
const ServiceRequest = require('../models/ServiceRequest');
const APIFeatures = require('../utils/apiFeatures');

exports.createReview = async (req, res, next) => {
  try {
    const { serviceRequestId, rating, comment } = req.body;
    
    const service = await ServiceRequest.findById(serviceRequestId);
    if (!service) return res.status(404).json({ status: 'fail', message: 'Service not found' });
    if (service.userId.toString() !== req.user.id) return res.status(403).json({ status: 'fail', message: 'Not authorized' });
    if (service.status !== 'Completed') return res.status(400).json({ status: 'fail', message: 'Can only review completed services' });
    
    const existingReview = await Review.findOne({ serviceRequestId, userId: req.user.id });
    if (existingReview) return res.status(400).json({ status: 'fail', message: 'Review already exists for this service' });

    const review = await Review.create({
      userId: req.user.id,
      serviceRequestId,
      rating,
      comment
    });

    res.status(201).json({ status: 'success', data: review });
  } catch (error) { next(error); }
};

exports.getAllReviews = async (req, res, next) => {
  try {
    const features = new APIFeatures(Review.find({ isApproved: true }).populate('userId', 'name profilePicUrl'), req.query)
      .filter()
      .sort()
      .paginate();

    const reviews = await features.query;
    res.status(200).json({ status: 'success', results: reviews.length, data: reviews });
  } catch (error) { next(error); }
};

exports.approveReview = async (req, res, next) => {
  try {
    const review = await Review.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true });
    if (!review) return res.status(404).json({ status: 'fail', message: 'Review not found' });
    res.status(200).json({ status: 'success', data: review });
  } catch (error) { next(error); }
};

exports.addReply = async (req, res, next) => {
  try {
    const { adminReply } = req.body;
    const review = await Review.findByIdAndUpdate(req.params.id, { adminReply }, { new: true });
    if (!review) return res.status(404).json({ status: 'fail', message: 'Review not found' });
    res.status(200).json({ status: 'success', data: review });
  } catch (error) { next(error); }
};
