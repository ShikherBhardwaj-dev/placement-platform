const mongoose = require('mongoose');
const Drive = require('../models/Drive');
const Application = require('../models/Application');
const { checkEligibility } = require('../utils/eligibility');
const { getMyProfile } = require('../services/userClient');
const { getProfiles } = require('../services/profileClient');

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

const applicationStatuses = ['Applied', 'Shortlisted', 'Interview', 'Selected', 'Rejected'];

exports.listApplications = async (req, res) => {
  try {
    const page = Number.parseInt(req.query.page, 10) || 1;
    const limit = Number.parseInt(req.query.limit, 10) || 10;
    if (page < 1 || limit < 1)
      return res.status(400).json({ success: false, message: 'page and limit must be positive numbers' });

    const filter = {};
    if (req.query.driveId) {
      if (!mongoose.isValidObjectId(req.query.driveId))
        return res.status(400).json({ success: false, message: 'Invalid drive id' });
      filter.driveId = req.query.driveId;
    }
    if (req.query.status) {
      if (!applicationStatuses.includes(req.query.status))
        return res.status(400).json({ success: false, message: 'Invalid status' });
      filter.status = req.query.status;
    }

    const [items, total] = await Promise.all([
      Application.find(filter)
        .populate('driveId', 'title')
        .sort({ appliedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Application.countDocuments(filter),
    ]);
    const profiles = await getProfiles(items.map((item) => item.userId));
    const enrichedItems = items.map((item) => {
      const profile = profiles.get(String(item.userId));
      const applicant = profile
        ? {
            name: profile.name,
            branch: profile.branch,
            cgpa: profile.cgpa,
            backlogs: profile.backlogs,
            skills: profile.skills,
            graduationYear: profile.graduationYear,
          }
        : null;

      const plainItem = typeof item.toObject === 'function' ? item.toObject() : { ...item };
      return { ...plainItem, applicant };
    });

    res.json({ success: true, data: { items: enrichedItems, page, limit, total } });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.updateApplicationStatus = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id))
      return res.status(400).json({ success: false, message: 'Invalid application id' });
    const status = req.body && req.body.status;
    if (!applicationStatuses.includes(status))
      return res.status(400).json({ success: false, message: 'Invalid status' });

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { $set: { status } },
      { new: true, runValidators: true }
    ).populate('driveId', 'title');
    if (!application)
      return res.status(404).json({ success: false, message: 'Application not found' });
    res.json({ success: true, data: application });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.applicationStats = async (req, res) => {
  try {
    const [byStatus, perDrive] = await Promise.all([
      Application.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      Application.aggregate([
        { $group: { _id: '$driveId', count: { $sum: 1 } } },
        {
          $lookup: {
            from: 'drives',
            localField: '_id',
            foreignField: '_id',
            as: 'drive',
          },
        },
        {
          $project: {
            _id: 1,
            count: 1,
            title: { $arrayElemAt: ['$drive.title', 0] },
          },
        },
        { $sort: { count: -1 } },
      ]),
    ]);
    res.json({ success: true, data: { byStatus, perDrive } });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};