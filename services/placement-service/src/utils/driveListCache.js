const redis = require('../config/redis');

exports.getVersion = async () => {
  if (!redis.isReady) {
    console.error('[placement-service] Drive list cache Redis unavailable; skipping cache');
    return null;
  }

  try {
    return (await redis.get('drives:version')) || '0';
  } catch (error) {
    console.error('[placement-service] Drive list cache Redis error:', error.message);
    return null;
  }
};

exports.invalidate = async () => {
  if (!redis.isReady) {
    console.error('[placement-service] Drive list cache Redis unavailable; skipping invalidation');
    return;
  }

  try {
    await redis.incr('drives:version');
  } catch (error) {
    console.error('[placement-service] Drive list cache invalidation failed:', error.message);
  }
};
