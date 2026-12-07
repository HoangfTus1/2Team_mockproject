const jwt = require('jsonwebtoken');
const env = require('../config/env');
const db = require('../config/db');
const AppError = require('../utils/AppError');

const authenticate = async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new AppError(401, 'Authentication required');

  let payload;
  try {
    payload = jwt.verify(token, env.JWT_SECRET);
  } catch {
    throw new AppError(401, 'Invalid or expired token');
  }

  const revoked = await db.query('SELECT 1 FROM revoked_tokens WHERE jti = $1', [payload.jti]);
  if (revoked.rowCount) throw new AppError(401, 'Token has been revoked, please log in again');

  const { rows } = await db.query(
    'SELECT id, username, email, role, created_at, token_version FROM users WHERE id = $1', [payload.sub]);
  if (!rows[0]) throw new AppError(401, 'Account no longer exists');

  const { token_version, ...user } = rows[0];
  if ((payload.tv ?? 0) !== token_version) throw new AppError(401, 'Session expired, please log in again');

  req.user = user;
  req.tokenInfo = { jti: payload.jti, exp: payload.exp };
  next();
};

const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    throw new AppError(403, 'You do not have permission to perform this action');
  }
  next();
};

module.exports = { authenticate, requireRole };