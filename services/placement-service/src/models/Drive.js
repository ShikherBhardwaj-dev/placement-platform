const mongoose = require('mongoose');

const driveSchema = new mongoose.Schema({
  companyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Company', required: true },
  title: { type: String, required: true, trim: true },
  description: String,
  package: String,
  location: String,
  eligibility: {
    minCgpa: { type: Number, min: 0, max: 10, default: 0 },
    branches: { type: [String], default: [] },
    maxBacklogs: { type: Number, min: 0, default: 0 },
    requiredSkills: { type: [String], default: [] },
  },
  applicationDeadline: { type: Date, required: true },
  status: { type: String, enum: ['open', 'closed'], default: 'open' },
}, { timestamps: true });

module.exports = mongoose.model('Drive', driveSchema);
