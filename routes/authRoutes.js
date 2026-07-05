const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authValidator = require('../validators/authValidator');
const { loginLimiter } = require('../middleware/rateLimiter');
const { protect } = require('../middleware/authMiddleware');

router.post('/register', authValidator.registerValidation, authController.register);
router.post('/verify-email', authValidator.verifyEmailValidation, authController.verifyEmail);
router.post('/login', loginLimiter, authValidator.loginValidation, authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);
router.post('/forgot-password', authValidator.forgotPasswordValidation, authController.forgotPassword);
router.post('/reset-password', authValidator.resetPasswordValidation, authController.resetPassword);

module.exports = router;
