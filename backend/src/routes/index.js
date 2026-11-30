const router = require('express').Router();
const characters = require('../controllers/character.controller');

router.get('/health', (req, res) => res.json({ success: true, data: { status: 'ok' } }));
router.use('/auth', require('./auth.routes'));
router.get('/schools', characters.schools);
router.use('/characters', require('./character.routes'));
router.use('/runs', require('./run.routes'));

module.exports = router;
