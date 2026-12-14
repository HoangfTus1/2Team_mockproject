const router = require('express').Router();
const characters = require('../controllers/character.controller');

router.get('/health', (req, res) => res.json({ success: true, data: { status: 'ok' } }));
router.use('/auth', require('./auth.routes'));
router.get('/tuning', async (req, res) => {
  const { rows } = await require('../config/db').query('SELECT id, name, hp_pct, damage_pct, speed_pct FROM characters');
  res.json({ success: true, data: rows });
});
router.use('/admin', require('./admin.routes'));
router.get('/schools', characters.schools);
router.use('/characters', require('./character.routes'));
router.use('/runs', require('./run.routes'));

module.exports = router;