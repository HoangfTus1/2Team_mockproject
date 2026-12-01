const db = require('../config/db');
const AppError = require('../utils/AppError');
const { toPage, pageMeta, likeEscape } = require('../utils/response');

const SELECT = `c.id, c.name, c.school_id, s.name AS school, c.role, c.weapon_type, c.attack_type,
  c.base_hp, c.base_attack, c.move_speed, c.description, c.image_url, c.created_at`;
const FROM = 'FROM characters c JOIN schools s ON s.id = c.school_id';
const SORTS = { name: 'c.name', base_hp: 'c.base_hp', base_attack: 'c.base_attack',
  move_speed: 'c.move_speed', created_at: 'c.created_at' };

const list = async (q) => {
  const where = []; const params = [];
  const push = (v) => { params.push(v); return `$${params.length}`; };

  if (q.search) { const p = push(`%${likeEscape(q.search)}%`); where.push(`(c.name ILIKE ${p} OR c.description ILIKE ${p})`); }
  if (q.school_id) where.push(`c.school_id = ${push(q.school_id)}`);
  if (q.role) where.push(`c.role = ${push(q.role)}`);
  if (q.weapon_type) where.push(`c.weapon_type = ${push(q.weapon_type)}`);
  const clause = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const total = (await db.query(`SELECT COUNT(*)::int AS n ${FROM} ${clause}`, params)).rows[0].n;
  const { limit, offset } = toPage(q.page, q.limit);
  const { rows } = await db.query(
    `SELECT ${SELECT} ${FROM} ${clause}
    ORDER BY ${SORTS[q.sort]} ${q.order === 'desc' ? 'DESC' : 'ASC'}, c.id
    LIMIT ${push(limit)} OFFSET ${push(offset)}`, params);
  return { items: rows, meta: pageMeta(q.page, q.limit, total) };
};

const getById = async (id) => {
  const { rows } = await db.query(`SELECT ${SELECT} ${FROM} WHERE c.id = $1`, [id]);
  if (!rows[0]) throw new AppError(404, 'Character not found');
  return rows[0];
};

const assertSchool = async (schoolId) => {
  const r = await db.query('SELECT 1 FROM schools WHERE id = $1', [schoolId]);
  if (!r.rowCount) throw new AppError(400, 'Validation failed', [{ field: 'school_id', message: 'School does not exist' }]);
};

const FIELDS = ['name', 'school_id', 'role', 'weapon_type', 'attack_type', 'base_hp', 'base_attack', 'move_speed', 'description', 'image_url'];
const values = (b) => FIELDS.map((f) => b[f] ?? null);

const create = async (b) => {
  await assertSchool(b.school_id);
  const { rows } = await db.query(
    `INSERT INTO characters (${FIELDS.join(', ')}) VALUES (${FIELDS.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING id`,
    values(b));
  return getById(rows[0].id);
};

const update = async (id, b) => {
  await assertSchool(b.school_id);
  const set = FIELDS.map((f, i) => `${f} = $${i + 1}`).join(', ');
  const r = await db.query(`UPDATE characters SET ${set} WHERE id = $${FIELDS.length + 1} RETURNING id`, [...values(b), id]);
  if (!r.rowCount) throw new AppError(404, 'Character not found');
  return getById(id);
};

const remove = async (id) => {
  const r = await db.query('DELETE FROM characters WHERE id = $1', [id]);
  if (!r.rowCount) throw new AppError(404, 'Character not found');
};

const listSchools = async () => (await db.query('SELECT id, name FROM schools ORDER BY name')).rows;

module.exports = { list, getById, create, update, remove, listSchools };
