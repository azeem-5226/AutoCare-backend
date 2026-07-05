const { check } = require('express-validator');

exports.carValidation = [
  check('company', 'Company name is required').not().isEmpty(),
  check('model', 'Model name is required').not().isEmpty(),
  check('year', 'Valid year is required').isInt({ min: 1990 }),
  check('fuelType', 'Valid fuel type is required').isIn(['Petrol', 'Diesel', 'CNG', 'Electric', 'Hybrid']),
  check('transmission', 'Valid transmission is required').isIn(['Manual', 'Automatic', 'AMT', 'CVT', 'DCT'])
];
