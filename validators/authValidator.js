const { check } = require('express-validator');

exports.registerValidation = [
  check('name', 'Name is required').not().isEmpty().trim(),
  check('email', 'Please include a valid email').isEmail().normalizeEmail(),
  check('password', 'Password must be 6 or more characters').isLength({ min: 6 }),
  check('phone', 'Please enter a valid 10 digit phone number').optional().matches(/^[6-9]\d{9}$/)
];

exports.loginValidation = [
  check('email', 'Please include a valid email').isEmail().normalizeEmail(),
  check('password', 'Password is required').exists()
];

exports.forgotPasswordValidation = [
  check('email', 'Please include a valid email').isEmail().normalizeEmail()
];

exports.resetPasswordValidation = [
  check('email', 'Please include a valid email').isEmail().normalizeEmail(),
  check('otp', 'OTP is required').not().isEmpty(),
  check('newPassword', 'Password must be 6 or more characters').isLength({ min: 6 })
];

exports.verifyEmailValidation = [
  check('email', 'Please include a valid email').isEmail().normalizeEmail(),
  check('otp', 'OTP is required').not().isEmpty()
];

exports.changePasswordValidation = [
  check('currentPassword', 'Current password is required').exists(),
  check('newPassword', 'New password must be 6 or more characters').isLength({ min: 6 })
];
