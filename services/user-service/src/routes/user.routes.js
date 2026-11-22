const router = require('express').Router();
const { getMe, updateMe, getInternal } = require('../controllers/user.controller');
const { verifyToken } = require('../middleware/auth.middleware');

router.get('/internal/:userId', getInternal);
router.get('/me', verifyToken, getMe);
router.put('/me', verifyToken, updateMe);

module.exports = router;
