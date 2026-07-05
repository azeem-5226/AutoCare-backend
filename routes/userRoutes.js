const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const authValidator = require('../validators/authValidator');
const { protect } = require('../middleware/authMiddleware');
const { profilePicUpload } = require('../middleware/upload');

router.use(protect); // Apply protect middleware to all routes below

router.get('/me', userController.getMe);
router.put('/me', userController.updateMe);
router.put('/me/picture', profilePicUpload.single('profilePic'), userController.updateProfilePic);
router.put('/me/change-password', authValidator.changePasswordValidation, userController.changePassword);

module.exports = router;
