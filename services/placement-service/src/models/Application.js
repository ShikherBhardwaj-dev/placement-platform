const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true },
    driveId: { type: mongoose.Schema.Types.ObjectId, ref: 'Drive', required: true },
    status: {
      type: String,
      enum: ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'],
      default: 'Applied',
    },
  },
  { timestamps: { createdAt: 'appliedAt', updatedAt: 'updatedAt' } }
);

// One application per student per drive, enforced by the database itself
applicationSchema.index({ userId: 1, driveId: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);