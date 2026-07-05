const express = require('express');
const router = express.Router();
const blogController = require('../controllers/blogController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

// Public routes
router.get('/', blogController.getAllBlogs);
router.get('/:slug', blogController.getBlogBySlug);

// Admin routes
router.use(protect, adminOnly);
router.post('/', blogController.createBlog);
router.route('/:id')
  .put(blogController.updateBlog)
  .delete(blogController.deleteBlog);

module.exports = router;
