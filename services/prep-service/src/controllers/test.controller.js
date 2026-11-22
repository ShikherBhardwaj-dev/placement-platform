const mongoose = require('mongoose');
const Test = require('../models/Test');
const Question = require('../models/Question');

const allowedCreateFields = ['title', 'description', 'questions', 'duration'];
const pickAllowed = (body) =>
  allowedCreateFields.reduce((result, field) => {
    if (Object.prototype.hasOwnProperty.call(body, field)) result[field] = body[field];
    return result;
  }, {});

exports.list = async (req, res) => {
  try {
    const page = Number.parseInt(req.query.page, 10) || 1;
    const limit = Number.parseInt(req.query.limit, 10) || 10;
    if (page < 1 || limit < 1)
      return res.status(400).json({ success: false, message: 'page and limit must be positive numbers' });

    const [items, total] = await Promise.all([
      Test.find({})
        .select('title description duration totalMarks')
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Test.countDocuments({}),
    ]);
    res.json({ success: true, data: { items, page, limit, total } });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.getById = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid test id' });

    const query = Test.findById(req.params.id);
    if (req.user.role === 'admin') {
      query.populate('questions');
    } else {
      query.populate('questions', '-correctAnswer -explanation');
    }
    const test = await query;
    if (!test) return res.status(404).json({ success: false, message: 'Test not found' });
    res.json({ success: true, data: test });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.create = async (req, res) => {
  try {
    const data = pickAllowed(req.body);

    if (!Array.isArray(data.questions) || data.questions.length < 1)
      return res.status(400).json({ success: false, message: 'questions must contain at least 1 question' });
    if (data.questions.some((id) => !mongoose.isValidObjectId(id)))
      return res.status(400).json({ success: false, message: 'Invalid question id' });
    if (typeof data.duration !== 'number' || !Number.isFinite(data.duration) || data.duration <= 0)
      return res.status(400).json({ success: false, message: 'duration must be greater than 0' });

    const count = await Question.countDocuments({ _id: { $in: data.questions } });
    if (count !== data.questions.length)
      return res.status(400).json({ success: false, message: 'One or more questions do not exist' });

    data.totalMarks = data.questions.length;
    data.createdBy = req.user.id;
    const test = await Test.create(data);
    res.status(201).json({ success: true, data: test });
  } catch (e) {
    if (e.name === 'ValidationError') return res.status(400).json({ success: false, message: e.message });
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.remove = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid test id' });
    const test = await Test.findByIdAndDelete(req.params.id);
    if (!test) return res.status(404).json({ success: false, message: 'Test not found' });
    res.json({ success: true, data: test });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
