const router = require('express').Router();
const { verifyToken, requireRole } = require('../middleware/auth.middleware');
const { listMyApplications } = require('../controllers/application.controller');

router.get('/me', verifyToken, requireRole('student'), listMyApplications);
module.exports = router;