const FAQ = require('../models/FAQ');

exports.getAllFAQs = async (req, res, next) => {
  try {
    const query = { isActive: true };
    if (req.user && req.user.role === 'admin') delete query.isActive;

    const faqs = await FAQ.find(query).sort('order -createdAt');
    res.status(200).json({ status: 'success', results: faqs.length, data: faqs });
  } catch (error) { next(error); }
};

exports.createFAQ = async (req, res, next) => {
  try {
    const faq = await FAQ.create(req.body);
    res.status(201).json({ status: 'success', data: faq });
  } catch (error) { next(error); }
};

exports.updateFAQ = async (req, res, next) => {
  try {
    const faq = await FAQ.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!faq) return res.status(404).json({ status: 'fail', message: 'FAQ not found' });
    res.status(200).json({ status: 'success', data: faq });
  } catch (error) { next(error); }
};

exports.deleteFAQ = async (req, res, next) => {
  try {
    const faq = await FAQ.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!faq) return res.status(404).json({ status: 'fail', message: 'FAQ not found' });
    res.status(204).json({ status: 'success', data: null });
  } catch (error) { next(error); }
};
