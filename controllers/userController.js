const { validationResult } = require('express-validator');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const cloudinary = require('../config/cloudinary');

exports.getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id).select('-passwordHash -otpCode -refreshTokenHash');
    res.status(200).json({ status: 'success', data: user });
  } catch (error) { next(error); }
};

exports.updateMe = async (req, res, next) => {
  try {
    const { name, phone, address } = req.body;
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { name, phone, address },
      { new: true, runValidators: true }
    ).select('-passwordHash -otpCode -refreshTokenHash');
    
    res.status(200).json({ status: 'success', data: updatedUser });
  } catch (error) { next(error); }
};

exports.updateProfilePic = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ status: 'fail', message: 'Please upload an image' });
    }

    const user = await User.findById(req.user.id);

    // Delete old image from cloudinary if exists
    if (user.profilePicPublicId) {
      await cloudinary.uploader.destroy(user.profilePicPublicId);
    }

    user.profilePicUrl = req.file.path;
    user.profilePicPublicId = req.file.filename;
    await user.save();

    res.status(200).json({ 
      status: 'success', 
      data: { profilePicUrl: user.profilePicUrl } 
    });
  } catch (error) { next(error); }
};

exports.changePassword = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ status: 'fail', errors: errors.array() });

    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id).select('+passwordHash');

    if (!(await bcrypt.compare(currentPassword, user.passwordHash))) {
      return res.status(401).json({ status: 'fail', message: 'Incorrect current password' });
    }

    const salt = await bcrypt.genSalt(10);
    user.passwordHash = await bcrypt.hash(newPassword, salt);
    await user.save();

    res.status(200).json({ status: 'success', message: 'Password changed successfully' });
  } catch (error) { next(error); }
};
