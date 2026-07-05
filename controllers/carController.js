const { validationResult } = require('express-validator');
const Car = require('../models/Car');
const cloudinary = require('../config/cloudinary');

exports.getMyCars = async (req, res, next) => {
  try {
    const cars = await Car.find({ ownerId: req.user.id, isActive: true });
    res.status(200).json({ status: 'success', results: cars.length, data: cars });
  } catch (error) { next(error); }
};

exports.createCar = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ status: 'fail', errors: errors.array() });

    req.body.ownerId = req.user.id;
    const car = await Car.create(req.body);
    res.status(201).json({ status: 'success', data: car });
  } catch (error) { next(error); }
};

exports.updateCar = async (req, res, next) => {
  try {
    let car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ status: 'fail', message: 'Car not found' });
    
    if (car.ownerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ status: 'fail', message: 'Not authorized to update this car' });
    }

    car = await Car.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.status(200).json({ status: 'success', data: car });
  } catch (error) { next(error); }
};

exports.deleteCar = async (req, res, next) => {
  try {
    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ status: 'fail', message: 'Car not found' });
    
    if (car.ownerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ status: 'fail', message: 'Not authorized to delete this car' });
    }

    car.isActive = false;
    await car.save();
    res.status(204).json({ status: 'success', data: null });
  } catch (error) { next(error); }
};

exports.uploadCarPhotos = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ status: 'fail', message: 'Please upload up to 3 images' });
    }

    const car = await Car.findById(req.params.id);
    if (!car) return res.status(404).json({ status: 'fail', message: 'Car not found' });

    if (car.ownerId.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ status: 'fail', message: 'Not authorized to update this car' });
    }

    const newPhotos = req.files.map(file => file.path);
    const newPublicIds = req.files.map(file => file.filename);

    car.photos.push(...newPhotos);
    car.photoPublicIds.push(...newPublicIds);

    // Limit to 3 photos max, delete oldest if exceeding
    if (car.photos.length > 3) {
      const excess = car.photos.length - 3;
      const idsToDelete = car.photoPublicIds.splice(0, excess);
      car.photos.splice(0, excess);
      
      for (const id of idsToDelete) {
        await cloudinary.uploader.destroy(id);
      }
    }

    await car.save();
    res.status(200).json({ status: 'success', data: car });
  } catch (error) { next(error); }
};
