const db = require('../config/db');
const AppError = require('../utils/AppError');
const { toPage, pageMeta } = require('../utils/response');

const SELECT = `r.id, r.user_id, u.username, r.character_id, c.name AS character_name,
  r.score, r.wave_reached, r.enemies_killed, r.survival_seconds, r.note, r.created_at`;
const FROM = 'FROM runs r JOIN users u ON u.id = r.user_id JOIN characters c ON c.id = r.character_id';
const SORTS = ['score', 'wave_reached', 'enemies_killed', 'survival_seconds', 'created_at'];

const list = async (q, userId) => {
  const where = []; const params = [];
  const push = (v) => { params.push(v); return `$${params.length}`; };
  if (userId) where.push(`r.user_id = ${push(userId)}`);
  if (q.character_id) where.push(`r.character_id = ${push(q.character_id)}`);
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const total = (await db.query(`SELECT COUNT(*)::int AS n ${FROM} ${clause}`, params)).rows[0].n;
  const { limit, offset } = toPage(q.page, q.limit);
  const sort = SORTS.includes(q.sort) ? q.sort : 'score';
  const { rows } = await db.query(
    `SELECT ${SELECT} ${FROM} ${clause}
    ORDER BY r.${sort} ${q.order === 'asc' ? 'ASC' : 'DESC'}, r.id
    LIMIT ${push(limit)} OFFSET ${push(offset)}`, params);
  return { items: rows, meta: pageMeta(q.page, q.limit, total) };
};

const getById = async (id) => {
  const { rows } = await db.query(`SELECT ${SELECT} ${FROM} WHERE r.id = $1`, [id]);
  if (!rows[0]) throw new AppError(404, 'Run not found');
  return rows[0];
};

const create = async (userId, b) => {
  const ch = await db.query('SELECT 1 FROM characters WHERE id = $1', [b.character_id]);
  if (!ch.rowCount) throw new AppError(404, 'Character not found');
  const { rows } = await db.query(
    `INSERT INTO runs (user_id, character_id, score, wave_reached, enemies_killed, survival_seconds, note)
    VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
    [userId, b.character_id, b.score, b.wave_reached, b.enemies_killed, b.survival_seconds, b.note ?? null]);
  return getById(rows[0].id);
};

const assertOwnerOrAdmin = async (id, user) => {
  const run = await getById(id);
  if (run.user_id !== user.id && user.role !== 'admin') {
    throw new AppError(403, 'You can only modify your own runs');
  }
  return run;
};

const updateNote = async (id, user, { note }) => {
  await assertOwnerOrAdmin(id, user);
  await db.query('UPDATE runs SET note = $1 WHERE id = $2', [note, id]);
  return getById(id);
};

const remove = async (id, user) => {
  await assertOwnerOrAdmin(id, user);
  await db.query('DELETE FROM runs WHERE id = $1', [id]);
};

module.exports = { list, getById, create, updateNote, remove };