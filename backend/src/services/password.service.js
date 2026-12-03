const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const env = require('../config/env');
const db = require('../config/db');
const AppError = require('../utils/AppError');
const mailer = require('../utils/mailer');

const CODE_MINUTES = 15;
const RESEND_SECONDS = 60;
const MAX_ATTEMPTS = 5;

const hashCode = (userId, code) =>
  crypto.createHmac('sha256', env.JWT_SECRET).update(`reset:${userId}:${code}`).digest('hex');

const invalidCode = () =>
  new AppError(400, 'Invalid or expired code', [{ field: 'code', message: 'Invalid or expired code' }]);

const findUserId = async (email) =>
  (await db.query('SELECT id FROM users WHERE lower(email) = lower($1)', [email])).rows[0]?.id;

const requestReset = async ({ email }) => {
  const userId = await findUserId(email);
  if (!userId) return;

  const code = String(crypto.randomInt(0, 1_000_000)).padStart(6, '0');
  // Replaces the previous code, unless it was created less than RESEND_SECONDS ago
  const saved = await db.query(
    `INSERT INTO password_resets (user_id, code_hash, expires_at)
    VALUES ($1, $2, now() + make_interval(mins => $3))
    ON CONFLICT (user_id) DO UPDATE
      SET code_hash = EXCLUDED.code_hash, expires_at = EXCLUDED.expires_at, attempts = 0, created_at = now()
      WHERE password_resets.created_at < now() - make_interval(secs => $4)`,
    [userId, hashCode(userId, code), CODE_MINUTES, RESEND_SECONDS]);
  if (!saved.rowCount) return;

  mailer.sendResetCode(email, code, CODE_MINUTES)
    .catch((err) => console.error('Could not send reset email:', err.message));
};

const resetPassword = async ({ email, code, password }) => {
  const userId = await findUserId(email);
  if (!userId) throw invalidCode();

  const { rows } = await db.query(
    `UPDATE password_resets SET attempts = attempts + 1
    WHERE user_id = $1 AND expires_at > now() AND attempts < $2 RETURNING code_hash`,
    [userId, MAX_ATTEMPTS]);
  const hash = hashCode(userId, code);
  if (!rows[0] || !crypto.timingSafeEqual(Buffer.from(rows[0].code_hash), Buffer.from(hash))) throw invalidCode();

  const passwordHash = await bcrypt.hash(password, env.BCRYPT_ROUNDS);
  const client = await db.pool.connect();
  try {
    await client.query('BEGIN');
    const used = await client.query(
      'DELETE FROM password_resets WHERE user_id = $1 AND code_hash = $2', [userId, hash]);
    if (!used.rowCount) throw invalidCode();
    await client.query(
      'UPDATE users SET password_hash = $1, token_version = token_version + 1 WHERE id = $2',
      [passwordHash, userId]);
    await client.query('COMMIT');
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

module.exports = { requestReset, resetPassword };