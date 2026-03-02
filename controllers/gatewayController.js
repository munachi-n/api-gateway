const ProxyService = require('../services/proxyService');
const providers = require('../config/providers');

const proxy = new ProxyService();

class GatewayController {
  static async forwardRequest(req, res, next) {
    try {
      const { provider, path } = req.params;

      if (!providers[provider]) {
        return res.status(400).json({
          success: false,
          error: { message: `Unknown provider: ${provider}`, code: 'INVALID_PROVIDER' },
        });
      }

      const result = await proxy.forward(provider, `/${path}`, {
        method: req.method,
        headers: GatewayController._buildHeaders(req),
        body: req.body,
        apiKey: req.providerKey?.replace(/^Bearer\s+/i, ''),
      });

      // Forward upstream headers we care about
      if (result.headers['content-type']) res.set('content-type', result.headers['content-type']);
      if (result.headers['x-ratelimit-remaining']) res.set('x-upstream-ratelimit-remaining', result.headers['x-ratelimit-remaining']);

      res.set('x-gateway-duration', `${result.duration}ms`);
      res.set('x-gateway-provider', provider);
      res.set('x-gateway-attempts', String(result.attempts));

      res.status(result.status).json(result.data);
    } catch (error) {
      next(error);
    }
  }

  static listProviders(req, res) {
    const list = Object.entries(providers).map(([key, p]) => ({
      id: key,
      name: p.name,
      endpoints: Object.keys(p.endpoints),
      models: p.models,
    }));
    res.json({ success: true, data: list });
  }

  static _buildHeaders(req) {
    const headers = { 'Content-Type': 'application/json' };
    if (req.headers['x-request-id']) headers['x-request-id'] = req.headers['x-request-id'];
    return headers;
  }
}

module.exports = GatewayController;
