const { createHash } = require('crypto');
const redis = require('../config/redis');

const WINDOW_SECONDS = 15 * 60;
const MAX_FAILED_ATTEMPTS = 5;

const getKey = (req) => {
  const email = req.body && typeof req.body.email === 'string'
    ? req.body.email.trim().toLowerCase()
    : '';
  const identity = JSON.stringify([req.ip || req.socket.remoteAddress || '', email]);
  const digest = createHash('sha256').update(identity).digest('hex');
  return `login:failed:${digest}`;
};

const logRedisError = (error) => console.error('[auth-service] Login rate-limit Redis error:', error.message);

const recordFailure = async (key) => {
  if (!redis.isReady) return;
  try {
    const attempts = await redis.incr(key);
    if (attempts === 1) await redis.expire(key, WINDOW_SECONDS);
  } catch (error) {
    logRedisError(error);
  }
};

const clearFailures = async (key) => {
  if (!redis.isReady) return;
  try {
    await redis.del(key);
  } catch (error) {
    logRedisError(error);
  }
};

const loginRateLimit = async (req, res, next) => {
  const key = getKey(req);

  if (redis.isReady) {
    try {
      const attempts = Number(await redis.get(key));
      if (attempts >= MAX_FAILED_ATTEMPTS) {
        let ttl = await redis.ttl(key);
        if (ttl === -1) {
          await redis.expire(key, WINDOW_SECONDS);
          ttl = WINDOW_SECONDS;
        }
        if (ttl > 0) {
          res.set('Retry-After', String(ttl));
          return res.status(429).json({
            success: false,
            message: `Too many login attempts. Try again in ${Math.max(1, Math.ceil(ttl / 60))} minutes.`
          });
        }
      }
    } catch (error) {
      logRedisError(error);
    }
  }

  const sendJson = res.json.bind(res);
  res.json = (body) => {
    if (res.statusCode === 401) {
      recordFailure(key).then(() => sendJson(body));
      return res;
    }
    if (res.statusCode === 200 && body && body.success === true) {
      clearFailures(key).then(() => sendJson(body));
      return res;
    }
    return sendJson(body);
  };

  next();
};

module.exports = loginRateLimit;
