const router = require('express').Router();
const { verifyToken, requireRole } = require('../middleware/auth.middleware');
const { getMyProgress } = require('../controllers/attempt.controller');

router.get('/me', verifyToken, requireRole('student'), getMyProgress);
module.exports = router;