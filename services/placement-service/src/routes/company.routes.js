const router = require('express').Router();
const companyController = require('../controllers/company.controller');
const { verifyToken, requireRole } = require('../middleware/auth.middleware');

router.use(verifyToken);
router.get('/', companyController.list);
router.get('/:id', companyController.getById);
router.post('/', requireRole('admin'), companyController.create);
router.put('/:id', requireRole('admin'), companyController.update);
router.delete('/:id', requireRole('admin'), companyController.remove);

module.exports = router;
