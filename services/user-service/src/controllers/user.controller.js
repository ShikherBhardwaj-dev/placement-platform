const Profile = require('../models/Profile');

const updateFields = ['name', 'branch', 'cgpa', 'backlogs', 'skills', 'graduationYear', 'phone'];

exports.getMe = async (req, res) => {
  try {
    let profile = await Profile.findOne({ userId: String(req.user.id) });
    if (!profile) profile = await Profile.create({ userId: String(req.user.id) });
    res.json({ success: true, data: profile });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.updateMe = async (req, res) => {
  try {
    if (Object.prototype.hasOwnProperty.call(req.body, 'userId'))
      return res.status(400).json({ success: false, message: 'userId cannot be changed' });

    const invalidFields = Object.keys(req.body).filter((field) => !updateFields.includes(field));
    if (invalidFields.length)
      return res.status(400).json({ success: false, message: 'Only profile update fields are allowed' });

    const { name, cgpa, backlogs, skills } = req.body;
    if (name !== undefined && (typeof name !== 'string' || name.trim().length > 100))
      return res.status(400).json({ success: false, message: 'name must be a string with at most 100 characters' });
    if (cgpa !== undefined && (typeof cgpa !== 'number' || !Number.isFinite(cgpa) || cgpa < 0 || cgpa > 10))
      return res.status(400).json({ success: false, message: 'cgpa must be a number between 0 and 10' });
    if (backlogs !== undefined && (typeof backlogs !== 'number' || !Number.isFinite(backlogs) || backlogs < 0))
      return res.status(400).json({ success: false, message: 'backlogs must be a non-negative number' });
    if (skills !== undefined && (!Array.isArray(skills) || skills.some((skill) => typeof skill !== 'string')))
      return res.status(400).json({ success: false, message: 'skills must be an array of strings' });

    const update = { ...req.body };
    if (name !== undefined) update.name = name.trim();

    const profile = await Profile.findOneAndUpdate(
      { userId: String(req.user.id) },
      { $set: update },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );
    res.json({ success: true, data: profile });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.getInternal = async (req, res) => {
  try {
    if (!process.env.INTERNAL_API_KEY || req.headers['x-internal-key'] !== process.env.INTERNAL_API_KEY)
      return res.status(401).json({ success: false, message: 'Unauthorized' });

    const profile = await Profile.findOne({ userId: req.params.userId });
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
    res.json({ success: true, data: profile });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};
