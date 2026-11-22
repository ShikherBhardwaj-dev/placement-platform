const mongoose = require('mongoose');
const Question = require('../models/Question');

const allowedFields = ['title', 'type', 'difficulty', 'topic', 'options', 'correctAnswer', 'explanation'];
const pickAllowed = (body) =>
  allowedFields.reduce((result, field) => {
    if (Object.prototype.hasOwnProperty.call(body, field)) result[field] = body[field];
    return result;
  }, {});

exports.list = async (req, res) => {
  try {
    const page = Number.parseInt(req.query.page, 10) || 1;
    const limit = Number.parseInt(req.query.limit, 10) || 10;
    if (page < 1 || limit < 1)
      return res.status(400).json({ success: false, message: 'page and limit must be positive numbers' });

    const filter = {};
    if (req.query.type) filter.type = req.query.type;
    if (req.query.topic) filter.topic = { $regex: req.query.topic, $options: 'i' };
    if (req.query.difficulty) filter.difficulty = req.query.difficulty;

    let query = Question.find(filter).sort({ createdAt: -1 }).skip((page - 1) * limit).limit(limit);
    if (req.user.role !== 'admin') query = query.select('-correctAnswer -explanation');

    const [items, total] = await Promise.all([
      query,
      Question.countDocuments(filter),
    ]);
    res.json({ success: true, data: { items, page, limit, total } });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.create = async (req, res) => {
  try {
    const question = await Question.create(pickAllowed(req.body));
    res.status(201).json({ success: true, data: question });
  } catch (e) {
    if (e.name === 'ValidationError') return res.status(400).json({ success: false, message: e.message });
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.update = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid question id' });

    const question = await Question.findById(req.params.id);
    if (!question) return res.status(404).json({ success: false, message: 'Question not found' });

    const data = pickAllowed(req.body);
    Object.assign(question, data);
    await question.save();
    res.json({ success: true, data: question });
  } catch (e) {
    if (e.name === 'ValidationError') return res.status(400).json({ success: false, message: e.message });
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.remove = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid question id' });
    const question = await Question.findByIdAndDelete(req.params.id);
    if (!question) return res.status(404).json({ success: false, message: 'Question not found' });
    res.json({ success: true, data: question });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
