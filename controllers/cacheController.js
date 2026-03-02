const cacheMiddleware = require('../middlewares/cacheMiddleware');

class CacheController {
  static getStats(req, res) {
    res.json({ success: true, data: cacheMiddleware.cache.stats() });
  }

  static clearCache(req, res) {
    cacheMiddleware.cache.clear();
    res.json({ success: true, message: 'Cache cleared' });
  }

  static cleanupExpired(req, res) {
    const before = cacheMiddleware.cache.size();
    cacheMiddleware.cache.cleanup();
    const after = cacheMiddleware.cache.size();
    res.json({ success: true, message: `Cleaned up ${before - after} expired entries`, remaining: after });
  }
}

module.exports = CacheController;
