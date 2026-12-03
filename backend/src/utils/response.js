const ok = (res, data, { status = 200, meta } = {}) =>
  res.status(status).json({ success: true, data, ...(meta && { meta }) });

const toPage = (page, limit) => ({ limit, offset: (page - 1) * limit });
const pageMeta = (page, limit, total) => ({
  page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)),
});
// Escape LIKE wildcards in user-provided search text
const likeEscape = (s) => s.replace(/[\\%_]/g, '\\$&');

module.exports = { ok, toPage, pageMeta, likeEscape };
