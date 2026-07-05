const express = require('express');
const router = express.Router();
const faqController = require('../controllers/faqController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

// Public route
router.get('/', faqController.getAllFAQs);

// Admin routes
router.use(protect, adminOnly);
router.post('/', faqController.createFAQ);
router.route('/:id')
  .put(faqController.updateFAQ)
  .delete(faqController.deleteFAQ);

module.exports = router;
