const router = require('express').Router();
const questionController = require('../controllers/question.controller');
const { verifyToken, requireRole } = require('../middleware/auth.middleware');

router.use(verifyToken);
router.get('/', questionController.list);
router.post('/', requireRole('admin'), questionController.create);
router.put('/:id', requireRole('admin'), questionController.update);
router.delete('/:id', requireRole('admin'), questionController.remove);

module.exports = router;
