const { protect } = require('./authMiddleware');

const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403).json({ status: 'fail', message: 'Not authorized as an admin' });
  }
};

module.exports = { adminOnly };
