const router = require('express').Router();
const driveController = require('../controllers/drive.controller');
const { verifyToken, requireRole } = require('../middleware/auth.middleware');

router.use(verifyToken);
router.get('/', driveController.list);
router.get('/:id', driveController.getById);
router.post('/', requireRole('admin'), driveController.create);
router.put('/:id', requireRole('admin'), driveController.update);
router.delete('/:id', requireRole('admin'), driveController.remove);

module.exports = router;
