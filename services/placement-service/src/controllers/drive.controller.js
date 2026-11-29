const mongoose = require('mongoose');
const { createHash } = require('crypto');
const Drive = require('../models/Drive');
const Company = require('../models/Company');
const redis = require('../config/redis');
const driveListCache = require('../utils/driveListCache');

const topFields = ['companyId', 'title', 'description', 'package', 'location', 'eligibility', 'applicationDeadline', 'status'];

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const pickTopFields = (body) =>
  topFields.reduce((result, field) => {
    if (Object.prototype.hasOwnProperty.call(body, field)) result[field] = body[field];
    return result;
  }, {});

const pickEligibility = (eligibility) => {
  if (!eligibility || typeof eligibility !== 'object' || Array.isArray(eligibility)) return null;
  const result = {};
  ['minCgpa', 'branches', 'maxBacklogs', 'requiredSkills'].forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(eligibility, field)) result[field] = eligibility[field];
  });
  return result;
};

const validateEligibility = (eligibility) => {
  if (!eligibility) return null;
  if (eligibility.minCgpa !== undefined &&
      (typeof eligibility.minCgpa !== 'number' || !Number.isFinite(eligibility.minCgpa) ||
       eligibility.minCgpa < 0 || eligibility.minCgpa > 10))
    return 'minCgpa must be a number between 0 and 10';
  if (eligibility.maxBacklogs !== undefined &&
      (typeof eligibility.maxBacklogs !== 'number' || !Number.isFinite(eligibility.maxBacklogs) ||
       eligibility.maxBacklogs < 0))
    return 'maxBacklogs must be a non-negative number';
  if (eligibility.branches !== undefined &&
      (!Array.isArray(eligibility.branches) ||
       eligibility.branches.some((value) => typeof value !== 'string')))
    return 'branches must be an array of strings';
  if (eligibility.requiredSkills !== undefined &&
      (!Array.isArray(eligibility.requiredSkills) ||
       eligibility.requiredSkills.some((value) => typeof value !== 'string')))
    return 'requiredSkills must be an array of strings';
  return null;
};

exports.list = async (req, res) => {
  res.set('X-Cache', 'MISS');
  try {
    const page = Number.parseInt(req.query.page, 10) || 1;
    const limit = Number.parseInt(req.query.limit, 10) || 10;
    if (page < 1 || limit < 1)
      return res.status(400).json({ success: false, message: 'page and limit must be positive numbers' });

    const filter = {};
    if (req.query.status) {
      if (!['open', 'closed'].includes(req.query.status))
        return res.status(400).json({ success: false, message: 'Invalid status' });
      filter.status = req.query.status;
    }
    if (req.query.companyId) {
      if (!isValidObjectId(req.query.companyId))
        return res.status(400).json({ success: false, message: 'Invalid company id' });
      filter.companyId = req.query.companyId;
    }
    if (req.query.search) filter.title = { $regex: req.query.search, $options: 'i' };

    const normalizedQuery = { page, limit };
    if (filter.status) normalizedQuery.status = filter.status;
    if (filter.companyId) normalizedQuery.companyId = String(filter.companyId);
    if (filter.title) normalizedQuery.search = req.query.search;
    const version = await driveListCache.getVersion();
    let cacheKey;
    if (version !== null) {
      const queryHash = createHash('sha256')
        .update(`${JSON.stringify(normalizedQuery)}|${req.user.role}`)
        .digest('hex');
      cacheKey = `drives:list:v${version}:${queryHash}`;
      try {
        const cached = await redis.get(cacheKey);
        if (cached !== null) {
          const responseBody = JSON.parse(cached);
          res.set('X-Cache', 'HIT');
          return res.json(responseBody);
        }
      } catch (error) {
        console.error('[placement-service] Drive list cache read failed:', error.message);
        cacheKey = null;
      }
    }

    const [items, total] = await Promise.all([
      Drive.find(filter).populate('companyId', 'name').sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit),
      Drive.countDocuments(filter),
    ]);
    const responseBody = { success: true, data: { items, page, limit, total } };
    if (cacheKey) {
      try {
        await redis.setEx(cacheKey, 60, JSON.stringify(responseBody));
      } catch (error) {
        console.error('[placement-service] Drive list cache write failed:', error.message);
      }
    }
    res.json(responseBody);
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.getById = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid drive id' });
    const drive = await Drive.findById(req.params.id).populate('companyId', 'name');
    if (!drive) return res.status(404).json({ success: false, message: 'Drive not found' });
    res.json({ success: true, data: drive });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.create = async (req, res) => {
  try {
    if (!req.body.companyId || !isValidObjectId(req.body.companyId))
      return res.status(400).json({ success: false, message: 'Valid companyId is required' });
    if (!req.body.applicationDeadline || Number.isNaN(new Date(req.body.applicationDeadline).getTime()))
      return res.status(400).json({ success: false, message: 'Valid applicationDeadline is required' });
    if (!await Company.findById(req.body.companyId))
      return res.status(404).json({ success: false, message: 'Company not found' });

    const eligibility = pickEligibility(req.body.eligibility);
    if (req.body.eligibility !== undefined && eligibility === null)
      return res.status(400).json({ success: false, message: 'eligibility must be an object' });
    if (eligibility) {
      const eligibilityError = validateEligibility(eligibility);
      if (eligibilityError) return res.status(400).json({ success: false, message: eligibilityError });
    }

    const data = pickTopFields(req.body);
    if (eligibility) data.eligibility = eligibility;
    const drive = await Drive.create(data);
    await driveListCache.invalidate();
    res.status(201).json({ success: true, data: drive });
  } catch (e) {
    if (e.name === 'ValidationError') return res.status(400).json({ success: false, message: e.message });
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.update = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid drive id' });

    if (Object.prototype.hasOwnProperty.call(req.body, 'companyId')) {
      if (!isValidObjectId(req.body.companyId))
        return res.status(400).json({ success: false, message: 'Valid companyId is required' });
      if (!await Company.findById(req.body.companyId))
        return res.status(404).json({ success: false, message: 'Company not found' });
    }
    if (Object.prototype.hasOwnProperty.call(req.body, 'applicationDeadline')) {
      if (!req.body.applicationDeadline || Number.isNaN(new Date(req.body.applicationDeadline).getTime()))
        return res.status(400).json({ success: false, message: 'Valid applicationDeadline is required' });
    }

    const eligibility = req.body.eligibility === undefined ? undefined : pickEligibility(req.body.eligibility);
    if (Object.prototype.hasOwnProperty.call(req.body, 'eligibility') && eligibility === null)
      return res.status(400).json({ success: false, message: 'eligibility must be an object' });
    if (eligibility) {
      const eligibilityError = validateEligibility(eligibility);
      if (eligibilityError) return res.status(400).json({ success: false, message: eligibilityError });
    }

    const data = pickTopFields(req.body);
    if (Object.prototype.hasOwnProperty.call(req.body, 'eligibility')) {
      delete data.eligibility;
      Object.keys(eligibility).forEach((field) => {
        data[`eligibility.${field}`] = eligibility[field];
      });
    }
    const drive = await Drive.findByIdAndUpdate(req.params.id, data, { new: true, runValidators: true });
    if (!drive) return res.status(404).json({ success: false, message: 'Drive not found' });
    await driveListCache.invalidate();
    res.json({ success: true, data: await Drive.findById(drive._id).populate('companyId', 'name') });
  } catch (e) {
    if (e.name === 'ValidationError') return res.status(400).json({ success: false, message: e.message });
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.remove = async (req, res) => {
  try {
    if (!isValidObjectId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid drive id' });
    const drive = await Drive.findByIdAndDelete(req.params.id);
    if (!drive) return res.status(404).json({ success: false, message: 'Drive not found' });
    await driveListCache.invalidate();
    res.json({ success: true, data: drive });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
