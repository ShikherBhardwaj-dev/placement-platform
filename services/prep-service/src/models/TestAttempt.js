const mongoose = require('mongoose');

const attemptSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    testId: { type: mongoose.Schema.Types.ObjectId, ref: 'Test', required: true },
    answers: [{ _id: false, questionId: mongoose.Schema.Types.ObjectId, selected: String }],
    // Per-question outcome, stored so progress can be computed per topic later
    results: [{ _id: false, questionId: mongoose.Schema.Types.ObjectId, topic: String, correct: Boolean }],
    score: { type: Number, required: true },
    total: { type: Number, required: true },
  },
  { timestamps: { createdAt: 'submittedAt', updatedAt: false } }
);

attemptSchema.index({ userId: 1, testId: 1, submittedAt: -1 });

module.exports = mongoose.model('TestAttempt', attemptSchema);