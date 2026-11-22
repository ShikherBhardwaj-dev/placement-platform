const router = require('express').Router();
const { verifyToken, requireRole } = require('../middleware/auth.middleware');
const {
  listMyApplications,
  listApplications,
  updateApplicationStatus,
  applicationStats,
} = require('../controllers/application.controller');

router.get('/me', verifyToken, requireRole('student'), listMyApplications);

router.get('/stats', verifyToken, requireRole('admin'), applicationStats);
router.get('/', verifyToken, requireRole('admin'), listApplications);
router.put('/:id/status', verifyToken, requireRole('admin'), updateApplicationStatus);

module.exports = router;