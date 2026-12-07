const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const env = require('../config/env');
const db = require('../config/db');
const AppError = require('../utils/AppError');

const PUBLIC = 'id, username, email, role, created_at, token_version';
const DUMMY_HASH = bcrypt.hashSync('dummy-password', env.BCRYPT_ROUNDS);

const signToken = (user) =>
  jwt.sign({ sub: user.id, role: user.role, tv: user.token_version ?? 0 }, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
    jwtid: crypto.randomUUID(),
  });

const register = async ({ username, email, password }) => {
  const dup = await db.query(
    'SELECT username, email FROM users WHERE lower(username) = lower($1) OR lower(email) = lower($2)',
    [username, email]);
  if (dup.rowCount) {
    const errors = [];
    if (dup.rows.some((r) => r.username.toLowerCase() === username.toLowerCase()))
      errors.push({ field: 'username', message: 'Username is already taken' });
    if (dup.rows.some((r) => r.email.toLowerCase() === email))
      errors.push({ field: 'email', message: 'Email is already registered' });
    throw new AppError(409, 'Account already exists', errors);
  }

  const hash = await bcrypt.hash(password, env.BCRYPT_ROUNDS);
  const { rows } = await db.query(
    `INSERT INTO users (username, email, password_hash) VALUES ($1, $2, $3) RETURNING ${PUBLIC}`,
    [username, email, hash]);
  const { token_version, ...safe } = rows[0];
  return { user: safe, token: signToken(rows[0]) };
};

const login = async ({ identifier, password }) => {
  const { rows } = await db.query(
    'SELECT * FROM users WHERE lower(email) = lower($1) OR lower(username) = lower($1)', [identifier]);
  const user = rows[0];
  const valid = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);
  if (!user || !valid) throw new AppError(401, 'Invalid email/username or password');

  const { password_hash, token_version, ...safe } = user;
  return { user: safe, token: signToken(user) };
};

const logout = async ({ jti, exp }) => {
  await db.query(
    'INSERT INTO revoked_tokens (jti, expires_at) VALUES ($1, to_timestamp($2)) ON CONFLICT DO NOTHING',
    [jti, exp]);
  // Housekeeping: drop tokens that have expired anyway
  await db.query('DELETE FROM revoked_tokens WHERE expires_at < now()');
};

module.exports = { register, login, logout };