const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const generateOTP = require('../utils/generateOTP');
const emailService = require('../services/emailService');

const generateTokens = (id) => {
  const accessToken = jwt.sign({ id }, process.env.JWT_ACCESS_SECRET, { expiresIn: process.env.JWT_ACCESS_EXPIRE });
  const refreshToken = jwt.sign({ id }, process.env.JWT_REFRESH_SECRET, { expiresIn: process.env.JWT_REFRESH_EXPIRE });
  return { accessToken, refreshToken };
};

exports.register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ status: 'fail', errors: errors.array() });

    const { name, email, password, phone } = req.body;
    let user = await User.findOne({ email });
    if (user) return res.status(400).json({ status: 'fail', message: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);
    
    const { otp, otpExpiry } = generateOTP();

    user = await User.create({ name, email, passwordHash, phone, otpCode: otp, otpExpiry });

    await emailService.sendWelcomeEmail(user);
    await emailService.sendOTPEmail(user, otp);

    res.status(201).json({ status: 'success', message: 'User registered. Please check your email for OTP.' });
  } catch (error) { next(error); }
};

exports.verifyEmail = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ status: 'fail', errors: errors.array() });

    const { email, otp } = req.body;
    const user = await User.findOne({ email }).select('+otpCode +otpExpiry');

    if (!user) return res.status(400).json({ status: 'fail', message: 'User not found' });
    if (user.isEmailVerified) return res.status(400).json({ status: 'fail', message: 'Email already verified' });
    if (user.otpCode !== otp || user.otpExpiry < Date.now()) {
      return res.status(400).json({ status: 'fail', message: 'Invalid or expired OTP' });
    }

    user.isEmailVerified = true;
    user.otpCode = undefined;
    user.otpExpiry = undefined;
    await user.save();

    res.status(200).json({ status: 'success', message: 'Email verified successfully' });
  } catch (error) { next(error); }
};

exports.login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ status: 'fail', errors: errors.array() });

    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+passwordHash');

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return res.status(401).json({ status: 'fail', message: 'Invalid credentials' });
    }
    if (!user.isEmailVerified) {
      return res.status(401).json({ status: 'fail', message: 'Please verify your email first' });
    }
    if (!user.isActive) {
      return res.status(401).json({ status: 'fail', message: 'Your account is deactivated' });
    }

    const { accessToken, refreshToken } = generateTokens(user._id);
    
    const salt = await bcrypt.genSalt(10);
    user.refreshTokenHash = await bcrypt.hash(refreshToken, salt);
    await user.save();

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    const userObj = user.toObject();
    delete userObj.passwordHash;
    delete userObj.refreshTokenHash;

    res.status(200).json({ status: 'success', token: accessToken, user: userObj });
  } catch (error) { next(error); }
};

exports.refresh = async (req, res, next) => {
  try {
    const token = req.cookies.refreshToken;
    if (!token) return res.status(401).json({ status: 'fail', message: 'No refresh token provided' });

    const decoded = jwt.verify(token, process.env.JWT_REFRESH_SECRET);
    const user = await User.findById(decoded.id).select('+refreshTokenHash');

    if (!user || !user.refreshTokenHash || !(await bcrypt.compare(token, user.refreshTokenHash))) {
      return res.status(401).json({ status: 'fail', message: 'Invalid refresh token' });
    }

    const { accessToken, refreshToken } = generateTokens(user._id);
    const salt = await bcrypt.genSalt(10);
    user.refreshTokenHash = await bcrypt.hash(refreshToken, salt);
    await user.save();

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.status(200).json({ status: 'success', token: accessToken });
  } catch (error) { next(error); }
};

exports.logout = async (req, res, next) => {
  try {
    if (req.cookies.refreshToken) {
      const decoded = jwt.decode(req.cookies.refreshToken);
      if (decoded && decoded.id) {
        await User.findByIdAndUpdate(decoded.id, { refreshTokenHash: null });
      }
    }
    res.clearCookie('refreshToken');
    res.status(200).json({ status: 'success', message: 'Logged out successfully' });
  } catch (error) { next(error); }
};

exports.forgotPassword = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ status: 'fail', errors: errors.array() });

    const user = await User.findOne({ email: req.body.email });
    if (!user) return res.status(404).json({ status: 'fail', message: 'User not found' });

    const { otp, otpExpiry } = generateOTP();
    user.otpCode = otp;
    user.otpExpiry = otpExpiry;
    await user.save();

    await emailService.sendPasswordResetEmail(user, otp);
    res.status(200).json({ status: 'success', message: 'Password reset OTP sent to email' });
  } catch (error) { next(error); }
};

exports.resetPassword = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ status: 'fail', errors: errors.array() });

    const { email, otp, newPassword } = req.body;
    const user = await User.findOne({ email }).select('+otpCode +otpExpiry');

    if (!user || user.otpCode !== otp || user.otpExpiry < Date.now()) {
      return res.status(400).json({ status: 'fail', message: 'Invalid or expired OTP' });
    }

    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    user.otpCode = undefined;
    user.otpExpiry = undefined;
    await user.save();

    res.status(200).json({ status: 'success', message: 'Password reset successful' });
  } catch (error) { next(error); }
};
