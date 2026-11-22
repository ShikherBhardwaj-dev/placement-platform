const mongoose = require('mongoose');

const profileSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  name: { type: String, trim: true, maxlength: 100 },
  branch: { type: String, trim: true },
  cgpa: { type: Number, min: 0, max: 10 },
  backlogs: { type: Number, min: 0 },
  skills: { type: [String], default: [] },
  graduationYear: Number,
  phone: String,
  resumeUrl: String,
}, { timestamps: true });

module.exports = mongoose.model('Profile', profileSchema);
