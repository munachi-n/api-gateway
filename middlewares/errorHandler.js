function errorHandler(err, req, res, _next) {
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Gateway Error';

  console.error(`[Gateway Error] ${statusCode} - ${message}`);
  if (process.env.NODE_ENV !== 'production') console.error(err.stack);

  res.status(statusCode).json({
    success: false,
    error: { message, code: err.code || 'GATEWAY_ERROR' },
    ...(process.env.NODE_ENV !== 'production' && { stack: err.stack }),
  });
}

function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: { message: `Route ${req.method} ${req.originalUrl} not found`, code: 'NOT_FOUND' },
  });
}

module.exports = { errorHandler, notFoundHandler };
