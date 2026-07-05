const express = require('express');
const router = express.Router();
const carController = require('../controllers/carController');
const carValidator = require('../validators/carValidator');
const { protect } = require('../middleware/authMiddleware');
const { carPhotosUpload } = require('../middleware/upload');

router.use(protect);

router.route('/')
  .get(carController.getMyCars)
  .post(carValidator.carValidation, carController.createCar);

router.route('/:id')
  .put(carController.updateCar)
  .delete(carController.deleteCar);

router.post('/:id/photos', carPhotosUpload.array('photos', 3), carController.uploadCarPhotos);

module.exports = router;
