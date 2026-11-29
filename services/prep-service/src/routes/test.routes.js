const router = require('express').Router();
const testController = require('../controllers/test.controller');
const { verifyToken, requireRole } = require('../middleware/auth.middleware');
const { startTest, submitTest, listMyAttempts } = require('../controllers/attempt.controller');

router.use(verifyToken);
router.get('/', testController.list);
router.get('/:id', testController.getById);
router.post('/', requireRole('admin'), testController.create);
router.delete('/:id', requireRole('admin'), testController.remove);

router.post('/:id/start', requireRole('student'), startTest);
router.post('/:id/submit', verifyToken, requireRole('student'), submitTest);
router.get('/:id/attempts', verifyToken, requireRole('student'), listMyAttempts);

module.exports = router;
