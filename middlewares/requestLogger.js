const Logger = require('../utils/logger');

function createRequestLogger(options = {}) {
  const logger = new Logger(options);

  return (req, res, next) => {
    const start = Date.now();
    const { method, originalUrl, requestId } = req;

    res.on('finish', () => {
      const duration = Date.now() - start;
      const meta = {
        requestId,
        method,
        url: originalUrl,
        status: res.statusCode,
        duration: `${duration}ms`,
        ip: req.ip,
        gatewayKey: req.gatewayKey ? `${req.gatewayKey.substring(0, 8)}...` : null,
        provider: res.getHeader('x-gateway-provider') || null,
      };

      if (res.statusCode >= 500) logger.error('Request failed', meta);
      else if (res.statusCode >= 400) logger.warn('Client error', meta);
      else logger.info('Request completed', meta);
    });

    next();
  };
}

module.exports = createRequestLogger;
