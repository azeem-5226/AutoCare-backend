const { check } = require('express-validator');

exports.serviceValidation = [
  check('issueType', 'Valid issue type is required').isIn(['Engine', 'Brake', 'Tyre', 'AC', 'Battery', 'Oil Change', 'Accident Repair', 'Painting', 'Other']),
  check('problemDescription', 'Problem description must be between 20 and 1000 characters').isLength({ min: 20, max: 1000 })
];
