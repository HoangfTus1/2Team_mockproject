const router = require('express').Router();
const c = require('../controllers/run.controller');
const v = require('../validators/run.validator');
const validate = require('../middlewares/validate');
const { authenticate } = require('../middlewares/auth');

// Fixed paths must come before '/:id'
router.get('/leaderboard', validate({ query: v.leaderboard }), c.leaderboard);
router.get('/me', authenticate, validate({ query: v.mine }), c.mine);

router.get('/:id', validate({ params: v.id }), c.get);
router.post('/', authenticate, validate({ body: v.create }), c.create);
router.patch('/:id', authenticate, validate({ params: v.id, body: v.update }), c.update);
router.delete('/:id', authenticate, validate({ params: v.id }), c.remove);

module.exports = router;
