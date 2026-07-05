const { protect } = require('./authMiddleware');

const mechanicOnly = (req, res, next) => {
  if (req.user && (req.user.role === 'mechanic' || req.user.role === 'admin')) {
    next();
  } else {
    res.status(403).json({ status: 'fail', message: 'Not authorized as a mechanic' });
  }
};

module.exports = { mechanicOnly };
