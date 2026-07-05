const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

// Public route
router.get('/', reviewController.getAllReviews);

// Protected routes
router.post('/', protect, reviewController.createReview);

// Admin routes
router.put('/:id/approve', protect, adminOnly, reviewController.approveReview);
router.put('/:id/reply', protect, adminOnly, reviewController.addReply);

module.exports = router;
