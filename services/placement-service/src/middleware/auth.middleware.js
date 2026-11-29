const jwt = require('jsonwebtoken');
const redis = require('../config/redis');

exports.verifyToken = async (req, res, next) => {
  const token = (req.headers.authorization || '').split(' ')[1];
  if (!token) return res.status(401).json({ success: false, message: 'No token' });

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }

  req.user = decoded;
  if (decoded.jti) {
    if (!redis.isReady) {
      console.error('[placement-service] Token blacklist Redis unavailable; skipping revocation check');
    } else {
      try {
        if (await redis.exists(`blacklist:${decoded.jti}`)) {
          return res.status(401).json({ success: false, message: 'Token has been revoked' });
        }
      } catch (error) {
        console.error('[placement-service] Token blacklist Redis error:', error.message);
      }
    }
  }

  next();
};

exports.requireRole = (...roles) => (req, res, next) =>
  roles.includes(req.user.role) ? next() : res.status(403).json({ success: false, message: 'Forbidden' });
