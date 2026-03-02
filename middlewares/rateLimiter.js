const config = require('../config');

class RateLimiter {
  constructor(options = {}) {
    this.windowMs = options.windowMs || config.rateLimit.windowMs;
    this.max = options.maxRequests || config.rateLimit.maxRequests;
    this.clients = new Map();
    this.cleanupInterval = setInterval(() => this._cleanup(), this.windowMs);
  }

  middleware() {
    return (req, res, next) => {
      const key = req.gatewayKey || req.ip;
      const now = Date.now();

      if (!this.clients.has(key)) {
        this.clients.set(key, { count: 1, windowStart: now });
        this._setHeaders(res, this.max - 1, this.windowMs);
        return next();
      }

      const client = this.clients.get(key);

      if (now - client.windowStart > this.windowMs) {
        client.count = 1;
        client.windowStart = now;
        this._setHeaders(res, this.max - 1, this.windowMs);
        return next();
      }

      if (client.count >= this.max) {
        const retryAfter = Math.ceil((client.windowStart + this.windowMs - now) / 1000);
        res.set('Retry-After', String(retryAfter));
        this._setHeaders(res, 0, (client.windowStart + this.windowMs) - now);
        return res.status(429).json({
          success: false,
          error: { message: 'Rate limit exceeded', code: 'RATE_LIMITED', retryAfter },
        });
      }

      client.count++;
      this._setHeaders(res, this.max - client.count, (client.windowStart + this.windowMs) - now);
      next();
    };
  }

  _setHeaders(res, remaining, resetMs) {
    res.set('X-RateLimit-Limit', String(this.max));
    res.set('X-RateLimit-Remaining', String(Math.max(0, remaining)));
    res.set('X-RateLimit-Reset', String(Math.ceil(resetMs / 1000)));
  }

  _cleanup() {
    const now = Date.now();
    for (const [key, client] of this.clients) {
      if (now - client.windowStart > this.windowMs) this.clients.delete(key);
    }
  }

  destroy() { clearInterval(this.cleanupInterval); }
}

module.exports = RateLimiter;
