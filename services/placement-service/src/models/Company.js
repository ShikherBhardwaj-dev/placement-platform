const mongoose = require('mongoose');

const companySchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true, trim: true },
  description: String,
  website: String,
  industry: String,
  logoUrl: String,
}, { timestamps: true });

module.exports = mongoose.model('Company', companySchema);
