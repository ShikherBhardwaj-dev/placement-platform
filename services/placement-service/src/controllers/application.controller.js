const mongoose = require('mongoose');
const Drive = require('../models/Drive');
const Application = require('../models/Application');
const { checkEligibility } = require('../utils/eligibility');
const { getMyProfile } = require('../services/userClient');

const loadDrive = async (id, res) => {
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ success: false, message: 'Invalid drive id' });
    return null;
  }
  const drive = await Drive.findById(id);
  if (!drive) res.status(404).json({ success: false, message: 'Drive not found' });
  return drive;
};

exports.checkDriveEligibility = async (req, res) => {
  try {
    const drive = await loadDrive(req.params.id, res);
    if (!drive) return;
    let profile;
    try {
      profile = await getMyProfile(req.headers.authorization);
    } catch (e) {
      return res.status(502).json({ success: false, message: 'Could not fetch profile from user-service' });
    }
    res.json({ success: true, data: checkEligibility(profile, drive) });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.applyToDrive = async (req, res) => {
  try {
    const drive = await loadDrive(req.params.id, res);
    if (!drive) return;

    if (drive.status !== 'open' || new Date(drive.applicationDeadline) < new Date())
      return res.status(400).json({ success: false, message: 'Applications are closed for this drive' });

    const existing = await Application.findOne({ userId: req.user.id, driveId: drive._id });
    if (existing)
      return res.status(409).json({ success: false, message: 'You have already applied to this drive' });

    let profile;
    try {
      profile = await getMyProfile(req.headers.authorization);
    } catch (e) {
      return res.status(502).json({ success: false, message: 'Could not fetch profile from user-service' });
    }

    const result = checkEligibility(profile, drive);
    if (!result.eligible)
      return res.status(400).json({ success: false, message: 'Not eligible for this drive', reasons: result.reasons });

    const application = await Application.create({ userId: req.user.id, driveId: drive._id });
    res.status(201).json({ success: true, data: application });
  } catch (e) {
    // Two simultaneous requests can both pass the check above; the unique index catches the loser
    if (e.code === 11000)
      return res.status(409).json({ success: false, message: 'You have already applied to this drive' });
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.listMyApplications = async (req, res) => {
  try {
    const items = await Application.find({ userId: req.user.id })
      .populate('driveId', 'title location package applicationDeadline status')
      .sort({ appliedAt: -1 });
    res.json({ success: true, data: items });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};