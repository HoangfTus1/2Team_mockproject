const router = require('express').Router();
const c = require('../controllers/character.controller');
const v = require('../validators/character.validator');
const validate = require('../middlewares/validate');
const { authenticate, requireRole } = require('../middlewares/auth');

// Public: browse characters
router.get('/', validate({ query: v.list }), c.list);
router.get('/:id', validate({ params: v.id }), c.get);

// Admin only: manage characters
router.post('/', authenticate, requireRole('admin'), validate({ body: v.body }), c.create);
router.put('/:id', authenticate, requireRole('admin'), validate({ params: v.id, body: v.body }), c.update);
router.delete('/:id', authenticate, requireRole('admin'), validate({ params: v.id }), c.remove);

module.exports = router;
