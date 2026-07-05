const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');

const createStorage = (folderName) => {
  return new CloudinaryStorage({
    cloudinary: cloudinary,
    params: {
      folder: folderName,
      allowed_formats: ['jpeg', 'jpg', 'png', 'webp'],
    },
  });
};

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Not an image! Please upload only images.'), false);
  }
};

const profilePicUpload = multer({
  storage: createStorage('autocare/profiles'),
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 } // 2MB
});

const carPhotosUpload = multer({
  storage: createStorage('autocare/cars'),
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }
});

const serviceImagesUpload = multer({
  storage: createStorage('autocare/services'),
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 }
});

module.exports = { profilePicUpload, carPhotosUpload, serviceImagesUpload };
