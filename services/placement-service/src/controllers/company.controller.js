const mongoose = require('mongoose');
const Company = require('../models/Company');
const Drive = require('../models/Drive');
const driveListCache = require('../utils/driveListCache');

const allowedFields = ['name', 'description', 'website', 'industry', 'logoUrl'];
const pickAllowed = (body) =>
  allowedFields.reduce((result, field) => {
    if (Object.prototype.hasOwnProperty.call(body, field)) result[field] = body[field];
    return result;
  }, {});

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

exports.list = async (req, res) => {
  try {
    const page = Number.parseInt(req.query.page, 10) || 1;
    const limit = Number.parseInt(req.query.limit, 10) || 10;
    if (page < 1 || limit < 1)
      return res.status(400).json({ success: false, message: 'page and limit must be positive numbers' });

    const filter = {};
    if (req.query.search) filter.name = { $regex: req.query.search, $options: 'i' };
    const [items, total] = await Promise.all([
      Company.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Company.countDocuments(filter),
    ]);
    res.json({ success: true, data: { items, page, limit, total } });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.getById = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid company id' });
    const company = await Company.findById(req.params.id);
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });
    res.json({ success: true, data: company });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.create = async (req, res) => {
  try {
    const company = await Company.create(pickAllowed(req.body));
    await driveListCache.invalidate();
    res.status(201).json({ success: true, data: company });
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ success: false, message: 'Company already exists' });
    if (e.name === 'ValidationError') return res.status(400).json({ success: false, message: e.message });
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.update = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid company id' });
    const company = await Company.findByIdAndUpdate(req.params.id, pickAllowed(req.body), {
      new: true,
      runValidators: true,
    });
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });
    await driveListCache.invalidate();
    res.json({ success: true, data: company });
  } catch (e) {
    if (e.code === 11000) return res.status(409).json({ success: false, message: 'Company already exists' });
    if (e.name === 'ValidationError') return res.status(400).json({ success: false, message: e.message });
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.remove = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid company id' });
    if (await Drive.exists({ companyId: req.params.id }))
      return res.status(409).json({ success: false, message: 'Company has existing drives' });
    const company = await Company.findByIdAndDelete(req.params.id);
    if (!company) return res.status(404).json({ success: false, message: 'Company not found' });
    await driveListCache.invalidate();
    res.json({ success: true, data: company });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
