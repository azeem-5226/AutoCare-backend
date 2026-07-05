const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');
const invoiceController = require('../controllers/invoiceController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

router.use(protect, adminOnly);

// Dashboard Analytics
router.get('/analytics', adminController.getAnalytics);

// Services
router.get('/services', adminController.getAllServices);
router.put('/services/:id/status', adminController.updateServiceStatus);
router.put('/services/:id/assign', adminController.assignMechanic);
router.put('/services/:id/reject', adminController.rejectService);

// Users
router.get('/users', adminController.getAllUsers);
router.put('/users/:id/toggle', adminController.toggleUserStatus);

// Mechanics
router.route('/mechanics')
  .get(adminController.getAllMechanics)
  .post(adminController.createMechanic);

// Invoices
router.post('/invoices', invoiceController.createInvoice);

module.exports = router;
