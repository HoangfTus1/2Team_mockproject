const AppError = require('../utils/AppError');

module.exports = (schemas) => (req, res, next) => {
  req.valid = {};
  const errors = [];
  for (const key of ['params', 'query', 'body']) {
    if (!schemas[key]) continue;
    const result = schemas[key].safeParse(req[key] ?? {});
    if (result.success) req.valid[key] = result.data;
    else result.error.issues.forEach((i) => errors.push({ field: i.path.join('.') || key, message: i.message }));
  }
  if (errors.length) throw new AppError(400, 'Validation failed', errors);
  next();
};
