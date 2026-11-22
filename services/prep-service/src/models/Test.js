const mongoose = require('mongoose');

const testSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: String,
  questions: {
    type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question', required: true }],
    validate: {
      validator: (questions) => Array.isArray(questions) && questions.length >= 1,
      message: 'questions must contain at least 1 question',
    },
  },
  duration: { type: Number, required: true, validate: { validator: (value) => value > 0, message: 'duration must be greater than 0' } },
  totalMarks: { type: Number, required: true, min: 1 },
  createdBy: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model('Test', testSchema);
