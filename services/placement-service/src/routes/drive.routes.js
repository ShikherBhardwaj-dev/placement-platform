const router = require('express').Router();
const driveController = require('../controllers/drive.controller');
const { verifyToken, requireRole } = require('../middleware/auth.middleware');
const { checkDriveEligibility, applyToDrive } = require('../controllers/application.controller');

router.use(verifyToken);
router.get('/', driveController.list);
router.get('/:id', driveController.getById);
router.post('/', requireRole('admin'), driveController.create);
router.put('/:id', requireRole('admin'), driveController.update);
router.delete('/:id', requireRole('admin'), driveController.remove);

router.get('/:id/eligibility', verifyToken, requireRole('student'), checkDriveEligibility);
router.post('/:id/apply', verifyToken, requireRole('student'), applyToDrive);

module.exports = router;
