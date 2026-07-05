const express = require('express');
const router = express.Router();
const serviceController = require('../controllers/serviceController');
const serviceValidator = require('../validators/serviceValidator');
const { protect } = require('../middleware/authMiddleware');

router.use(protect);

router.route('/')
  .get(serviceController.getMyServiceRequests)
  .post(serviceValidator.serviceValidation, serviceController.createServiceRequest);

router.route('/:id')
  .get(serviceController.getServiceRequest);

module.exports = router;
