const redis = require('../config/redis');

const GRACE_SECONDS = Number(process.env.TEST_SUBMIT_GRACE_SECONDS) || 10;
const key = (userId, testId) => `testsession:${userId}:${testId}`;

// Start a session, or resume the running one. Fails open if Redis is unavailable.
async function startSession(userId, test) {
  const total = test.duration * 60;
  if (!redis.isReady) return { secondsLeft: total, resumed: false, enforced: false };
  try {
    const k = key(userId, test._id);
    const now = Date.now();
    const fresh = { startedAt: now, endsAt: now + total * 1000 };
    const ttl = total + GRACE_SECONDS + 300;
    let session = fresh;
    let resumed = false;
    const created = await redis.set(k, JSON.stringify(fresh), { NX: true, EX: ttl });
    if (!created) {
      const existing = JSON.parse((await redis.get(k)) || 'null');
      if (existing && now < existing.endsAt) {
        session = existing;
        resumed = true;
      } else {
        await redis.set(k, JSON.stringify(fresh), { EX: ttl }); // previous attempt timed out: new attempt
      }
    }
    return { secondsLeft: Math.max(0, Math.ceil((session.endsAt - now) / 1000)), resumed, enforced: true };
  } catch (e) {
    console.error('Test session start failed (continuing without server timer):', e.message);
    return { secondsLeft: total, resumed: false, enforced: false };
  }
}

// Called before scoring a submission.
async function checkSubmission(userId, testId) {
  if (!redis.isReady) return { ok: true, enforced: false };
  try {
    const raw = await redis.get(key(userId, testId));
    if (!raw) return { ok: false, message: 'No active test session. Start the test before submitting.' };
    const { endsAt } = JSON.parse(raw);
    if (Date.now() > endsAt + GRACE_SECONDS * 1000)
      return { ok: false, message: 'Time limit exceeded. Submission rejected.' };
    return { ok: true, enforced: true };
  } catch (e) {
    console.error('Test session check failed (accepting submission):', e.message);
    return { ok: true, enforced: false };
  }
}

async function endSession(userId, testId) {
  try {
    if (redis.isReady) await redis.del(key(userId, testId));
  } catch (e) {
    console.error('Test session cleanup failed:', e.message);
  }
}

module.exports = { startSession, checkSubmission, endSession };
