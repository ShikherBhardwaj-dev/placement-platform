const router = require('express').Router();
const { register, login, me, logout } = require('../controllers/auth.controller');
const { verifyToken } = require('../middleware/auth.middleware');
const loginRateLimit = require('../middleware/loginRateLimit');

router.post('/register', register);
router.post('/login', loginRateLimit, login);
router.get('/me', verifyToken, me);
router.post('/logout', verifyToken, logout);
module.exports = router;