const service = require('../services/character.service');
const { ok } = require('../utils/response');

exports.list = async (req, res) => {
  const { items, meta } = await service.list(req.valid.query);
  ok(res, items, { meta });
};
exports.get = async (req, res) => ok(res, await service.getById(req.valid.params.id));
exports.create = async (req, res) => ok(res, await service.create(req.valid.body), { status: 201 });
exports.update = async (req, res) => ok(res, await service.update(req.valid.params.id, req.valid.body));
exports.remove = async (req, res) => {
  await service.remove(req.valid.params.id);
  res.status(204).end();
};
exports.schools = async (req, res) => ok(res, await service.listSchools());
