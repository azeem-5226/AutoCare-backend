const Blog = require('../models/Blog');
const APIFeatures = require('../utils/apiFeatures');

exports.getAllBlogs = async (req, res, next) => {
  try {
    // Only published for public
    let query = { isPublished: true };
    if (req.user && req.user.role === 'admin') query = {}; // admin sees all
    if (req.query.category) query.category = req.query.category;

    const features = new APIFeatures(Blog.find(query).populate('author', 'name'), req.query)
      .filter()
      .sort()
      .paginate();

    const blogs = await features.query;
    const total = await Blog.countDocuments(query);
    
    res.status(200).json({ status: 'success', results: blogs.length, total, data: blogs });
  } catch (error) { next(error); }
};

exports.getBlogBySlug = async (req, res, next) => {
  try {
    const blog = await Blog.findOneAndUpdate(
      { slug: req.params.slug, isPublished: true },
      { $inc: { views: 1 } },
      { new: true }
    ).populate('author', 'name');

    if (!blog) return res.status(404).json({ status: 'fail', message: 'Blog not found' });
    res.status(200).json({ status: 'success', data: blog });
  } catch (error) { next(error); }
};

exports.createBlog = async (req, res, next) => {
  try {
    req.body.author = req.user.id;
    
    // Generate slug from title if not provided
    if (!req.body.slug && req.body.title) {
      req.body.slug = req.body.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    }

    const blog = await Blog.create(req.body);
    res.status(201).json({ status: 'success', data: blog });
  } catch (error) { next(error); }
};

exports.updateBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!blog) return res.status(404).json({ status: 'fail', message: 'Blog not found' });
    res.status(200).json({ status: 'success', data: blog });
  } catch (error) { next(error); }
};

exports.deleteBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);
    if (!blog) return res.status(404).json({ status: 'fail', message: 'Blog not found' });
    res.status(204).json({ status: 'success', data: null });
  } catch (error) { next(error); }
};
