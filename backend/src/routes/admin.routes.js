const router = require('express').Router();
const { z } = require('zod');
const db = require('../config/db');
const AppError = require('../utils/AppError');
const validate = require('../middlewares/validate');
const { authenticate, requireRole } = require('../middlewares/auth');
const { register } = require('../validators/auth.validator');

const int = (min, max) => z.coerce.number().int().min(min).max(max);
const id = z.object({ id: int(1, 2147483647) });
const list = z.object({ search: z.string().trim().max(100).default(''), page: int(1, 100000).default(1) });
const user = register.pick({ username: true, email: true }).extend({ role: z.enum(['user', 'admin']) });
const run = z.object({ score: int(0, 1e9), wave_reached: int(1, 1000) });
const tune = z.object({ hp_pct: int(25, 300), damage_pct: int(25, 300), speed_pct: int(25, 300) });
const like = (s) => `%${s.replace(/[\\%_]/g, '\\$&')}%`;

router.use(authenticate, requireRole('admin'));

const listing = (path, select, where, order) => router.get(path, validate({ query: list }), async (req, res) => {
  const { search, page } = req.valid.query;
  const { rows } = await db.query(
    `SELECT ${select} WHERE ${where} ORDER BY ${order} LIMIT 11 OFFSET $2`, [like(search), (page - 1) * 10]);
  res.json({ success: true, data: { items: rows.slice(0, 10), hasMore: rows.length > 10 } });
});
listing('/users', 'id, username, email, role FROM users', '(username ILIKE $1 OR email ILIKE $1)', 'id');
listing('/runs', 'r.id, u.username, r.score, r.wave_reached FROM runs r JOIN users u ON u.id = r.user_id',
  'u.username ILIKE $1', 'r.wave_reached DESC, r.score DESC, r.id');
listing('/characters', 'id, name, hp_pct, damage_pct, speed_pct FROM characters', 'name ILIKE $1', 'name');

const edit = (path, table, schema) => router.patch(`${path}/:id`, validate({ params: id, body: schema }), async (req, res) => {
  const target = req.valid.params.id;
  const body = req.valid.body;
  if (table === 'users' && target === req.user.id && body.role !== 'admin') {
    throw new AppError(400, 'You cannot remove your own admin role');
  }
  const keys = Object.keys(body); // only keys allowed by the schema
  const { rowCount } = await db.query(
    `UPDATE ${table} SET ${keys.map((k, i) => `${k} = $${i + 2}`).join(', ')} WHERE id = $1`,
    [target, ...keys.map((k) => body[k])]);
  if (!rowCount) throw new AppError(404, 'Record not found');
  res.json({ success: true, data: null });
});
edit('/users', 'users', user);
edit('/runs', 'runs', run);
edit('/characters', 'characters', tune);

const remove = (path, table) => router.delete(`${path}/:id`, validate({ params: id }), async (req, res) => {
  if (table === 'users' && req.valid.params.id === req.user.id) throw new AppError(400, 'You cannot delete yourself');
  const { rowCount } = await db.query(`DELETE FROM ${table} WHERE id = $1`, [req.valid.params.id]);
  if (!rowCount) throw new AppError(404, 'Record not found');
  res.status(204).end();
});
remove('/users', 'users');
remove('/runs', 'runs');

module.exports = router;