const mongoose = require('mongoose');
const Test = require('../models/Test');
const TestAttempt = require('../models/TestAttempt');
const { evaluate } = require('../utils/evaluate');
const { startSession, checkSubmission, endSession } = require('../utils/testSession');

exports.startTest = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid test id' });
    const test = await Test.findById(req.params.id).select('duration');
    if (!test) return res.status(404).json({ success: false, message: 'Test not found' });
    const data = await startSession(req.user.id, test);
    res.json({ success: true, data });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.submitTest = async (req, res) => {
  try {
    const { id } = req.params;
    const { answers } = req.body;
    if (!mongoose.isValidObjectId(id))
      return res.status(400).json({ success: false, message: 'Invalid test id' });
    if (!Array.isArray(answers))
      return res.status(400).json({ success: false, message: 'answers must be an array' });

    // Loads the real correct answers; they never came from the client
    const test = await Test.findById(id).populate('questions');
    if (!test) return res.status(404).json({ success: false, message: 'Test not found' });

    const timing = await checkSubmission(req.user.id, id);
    if (!timing.ok) return res.status(403).json({ success: false, message: timing.message });

    const { score, total, review } = evaluate(test.questions, answers);

    const attempt = await TestAttempt.create({
      userId: req.user.id,
      testId: test._id,
      answers: answers
        .filter((a) => a && mongoose.isValidObjectId(a.questionId))
        .map((a) => ({ questionId: a.questionId, selected: String(a.selected ?? '') })),
      results: review.map((r) => ({ questionId: r.questionId, topic: r.topic, correct: r.correct })),
      score,
      total,
    });

    await endSession(req.user.id, id);
    res.status(201).json({ success: true, data: { attemptId: attempt._id, score, total, review } });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.listMyAttempts = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid test id' });
    const items = await TestAttempt.find({ userId: req.user.id, testId: req.params.id })
      .select('-answers -results')
      .sort({ submittedAt: -1 });
    res.json({ success: true, data: items });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.getMyProgress = async (req, res) => {
  try {
    const userId = req.user.id;

    const topics = await TestAttempt.aggregate([
      { $match: { userId } },
      { $unwind: '$results' },
      {
        $group: {
          _id: '$results.topic',
          attempted: { $sum: 1 },
          correct: { $sum: { $cond: ['$results.correct', 1, 0] } },
        },
      },
      {
        $project: {
          _id: 0,
          topic: '$_id',
          attempted: 1,
          correct: 1,
          accuracy: { $round: [{ $multiply: [{ $divide: ['$correct', '$attempted'] }, 100] }, 1] },
        },
      },
      { $sort: { accuracy: 1 } }, // weakest topics first
    ]);

    const overall = await TestAttempt.aggregate([
      { $match: { userId, total: { $gt: 0 } } },
      {
        $group: {
          _id: null,
          testsTaken: { $sum: 1 },
          averagePercent: { $avg: { $multiply: [{ $divide: ['$score', '$total'] }, 100] } },
        },
      },
    ]);

    res.json({
      success: true,
      data: {
        testsTaken: overall[0]?.testsTaken || 0,
        averagePercent: overall[0] ? Math.round(overall[0].averagePercent * 10) / 10 : 0,
        topics,
      },
    });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};