const ServiceRequest = require('../models/ServiceRequest');

// Assuming mechanics have their own dashboard to view assigned tasks
exports.getAssignedTasks = async (req, res, next) => {
  try {
    const tasks = await ServiceRequest.find({ assignedMechanicId: req.user.id })
      .populate('carId', 'company model year')
      .sort('preferredDate');
      
    res.status(200).json({ status: 'success', results: tasks.length, data: tasks });
  } catch (error) { next(error); }
};
