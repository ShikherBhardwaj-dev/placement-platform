const bcrypt = require('bcryptjs');
const { randomUUID } = require('crypto');
const jwt = require('jsonwebtoken');
const redis = require('../config/redis');
const User = require('../models/User');

const sign = (u) => jwt.sign({ id: u._id, role: u.role }, process.env.JWT_SECRET, {
  expiresIn: '1d',
  jwtid: randomUUID()
});
const safe = (u) => ({ id: u._id, name: u.name, email: u.email, role: u.role });

exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password || password.length < 6)
      return res.status(400).json({ success: false, message: 'Name, email and a 6+ char password are required' });
    if (await User.findOne({ email: email.toLowerCase() }))
      return res.status(409).json({ success: false, message: 'Email already registered' });
    const user = await User.create({ name, email, password: await bcrypt.hash(password, 10) });
    res.status(201).json({ success: true, data: { token: sign(user), user: safe(user) } });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: (email || '').toLowerCase() });
    if (!user || !(await bcrypt.compare(password || '', user.password)))
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    res.json({ success: true, data: { token: sign(user), user: safe(user) } });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
};

exports.me = async (req, res) => {
  const user = await User.findById(req.user.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({ success: true, data: safe(user) });
};

exports.logout = async (req, res) => {
  const { jti, exp } = req.user;
  const remainingLifetime = exp - Date.now() / 1000;

  if (jti && remainingLifetime > 0) {
    if (!redis.isReady) {
      console.error('[auth-service] Token blacklist Redis unavailable; logout is failing open');
    } else {
      try {
        await redis.set(`blacklist:${jti}`, '1', { EX: Math.ceil(remainingLifetime) });
      } catch (error) {
        console.error('[auth-service] Token blacklist Redis error:', error.message);
      }
    }
  }

  res.json({ success: true, data: { message: 'Logged out' } });
};