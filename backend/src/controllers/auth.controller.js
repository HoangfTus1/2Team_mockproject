const service = require('../services/auth.service');
const passwordService = require('../services/password.service');
const { ok } = require('../utils/response');

exports.register = async (req, res) => ok(res, await service.register(req.valid.body), { status: 201 });
exports.login = async (req, res) => ok(res, await service.login(req.valid.body));
exports.logout = async (req, res) => {
  await service.logout(req.tokenInfo);
  ok(res, { message: 'Logged out' });
};
exports.me = async (req, res) => ok(res, { user: req.user });

// Always answers the same way so the endpoint cannot be used to find out which emails are registered
exports.forgotPassword = async (req, res) => {
  await passwordService.requestReset(req.valid.body);
  ok(res, { message: 'If that email is registered, a reset code has been sent' });
};
exports.resetPassword = async (req, res) => {
  await passwordService.resetPassword(req.valid.body);
  ok(res, { message: 'Password updated' });
};