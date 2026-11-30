const service = require('../services/auth.service');
const { ok } = require('../utils/response');

exports.register = async (req, res) => ok(res, await service.register(req.valid.body), { status: 201 });
exports.login = async (req, res) => ok(res, await service.login(req.valid.body));
exports.logout = async (req, res) => {
  await service.logout(req.tokenInfo);
  ok(res, { message: 'Logged out' });
};
exports.me = async (req, res) => ok(res, { user: req.user });
