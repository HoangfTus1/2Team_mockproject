const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const c = require('../controllers/auth.controller');
const v = require('../validators/auth.validator');
const validate = require('../middlewares/validate');
const { authenticate } = require('../middlewares/auth');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: true, legacyHeaders: false,
  message: { success: false, message: 'Too many attempts, please try again later' },
});

router.post('/register', limiter, validate({ body: v.register }), c.register);
router.post('/login', limiter, validate({ body: v.login }), c.login);
router.post('/forgot-password', limiter, validate({ body: v.forgotPassword }), c.forgotPassword);
router.post('/reset-password', limiter, validate({ body: v.resetPassword }), c.resetPassword);
router.post('/logout', authenticate, c.logout);
router.get('/me', authenticate, c.me);

module.exports = router;