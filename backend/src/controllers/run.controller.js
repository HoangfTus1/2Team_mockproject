const service = require('../services/run.service');
const { ok } = require('../utils/response');

exports.leaderboard = async (req, res) => {
  const { items, meta } = await service.list(req.valid.query);
  ok(res, items, { meta });
};
exports.mine = async (req, res) => {
  const { items, meta } = await service.list(req.valid.query, req.user.id);
  ok(res, items, { meta });
};
exports.get = async (req, res) => ok(res, await service.getById(req.valid.params.id));
exports.create = async (req, res) => ok(res, await service.create(req.user.id, req.valid.body), { status: 201 });
exports.update = async (req, res) => ok(res, await service.updateNote(req.valid.params.id, req.user, req.valid.body));
exports.remove = async (req, res) => {
  await service.remove(req.valid.params.id, req.user);
  res.status(204).end();
};
