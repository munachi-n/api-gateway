const CacheService = require('../services/cacheService');
const CacheKeyGenerator = require('../utils/cacheKeyGenerator');
const config = require('../config');

const cache = new CacheService({
  ttl: config.cache.ttl,
  maxSize: config.cache.maxSize,
});

function cacheMiddleware(options = {}) {
  return (req, res, next) => {
    if (!config.cache.enabled) return next();
    if (req.method !== 'POST' && req.method !== 'GET') return next();
    if (req.headers['x-cache-bypass'] === 'true') return next();

    const provider = req.params.provider || 'unknown';
    const path = req.params.path || req.path;
    const key = CacheKeyGenerator.generate(provider, path, req.body, {
      ignoreFields: options.ignoreFields || ['stream'],
    });

    const cached = cache.get(key);
    if (cached) {
      res.set('X-Cache', 'HIT');
      res.set('X-Cache-Key', key.substring(0, 20) + '...');
      return res.json({ ...cached, cached: true });
    }

    // Store original json method to intercept response
    const originalJson = res.json.bind(res);
    res.json = (data) => {
      if (res.statusCode >= 200 && res.statusCode < 300) {
        cache.set(key, data, options.ttl);
      }
      res.set('X-Cache', 'MISS');
      return originalJson(data);
    };

    next();
  };
}

cacheMiddleware.cache = cache;
module.exports = cacheMiddleware;
