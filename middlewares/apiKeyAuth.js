const { AuthenticationError } = require('../utils/errors');

function apiKeyAuth(req, res, next) {
  const apiKey = req.headers['x-gateway-key'] || req.query.gatewayKey;

  if (!apiKey) {
    return next(new AuthenticationError('Gateway API key is required. Provide via x-gateway-key header.'));
  }

  // Store the gateway key for tracking; provider key is separate
  req.gatewayKey = apiKey;
  req.providerKey = req.headers['x-provider-key'] || req.headers['authorization'];

  next();
}

module.exports = apiKeyAuth;
