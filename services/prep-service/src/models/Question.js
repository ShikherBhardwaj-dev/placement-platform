const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  type: { type: String, enum: ['DSA', 'Aptitude', 'Interview'], required: true },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], required: true },
  topic: { type: String, required: true, trim: true },
  options: {
    type: [String],
    required: true,
    validate: {
      validator: (options) => Array.isArray(options) && options.length >= 2 &&
        options.every((option) => typeof option === 'string'),
      message: 'options must contain at least 2 strings',
    },
  },
  correctAnswer: {
    type: String,
    required: true,
    validate: {
      validator: function (answer) {
        return Array.isArray(this.options) && this.options.includes(answer);
      },
      message: 'correctAnswer must exactly equal one of the options',
    },
  },
  explanation: String,
}, { timestamps: true });

module.exports = mongoose.model('Question', questionSchema);
