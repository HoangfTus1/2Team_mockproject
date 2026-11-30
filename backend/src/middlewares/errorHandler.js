const env = require('../config/env');
const AppError = require('../utils/AppError');

const notFound = (req, res, next) => next(new AppError(404, `Route not found: ${req.method} ${req.originalUrl}`));

const errorHandler = (err, req, res, next) => {
  let { status = 500, message = 'Internal server error', errors } = err;

  if (err.type === 'entity.parse.failed') { status = 400; message = 'Malformed JSON body'; }
  else if (err.code === '23505') { status = 409; message = 'A record with the same unique value already exists'; }
  else if (err.code === '23503') { status = 409; message = 'Operation conflicts with related records'; }
  else if (err.code === '22P02') { status = 400; message = 'Invalid value format'; }
  else if (!err.isOperational) {
    status = err.status && err.status < 500 ? err.status : 500;
    if (status === 500) {
      console.error(err);
      message = env.NODE_ENV === 'production' ? 'Internal server error' : err.message;
    }
  }

  res.status(status).json({ success: false, message, ...(errors && { errors }) });
};

module.exports = { notFound, errorHandler };
