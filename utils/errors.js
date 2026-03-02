class GatewayError extends Error {
  constructor(message, statusCode = 500, code = 'GATEWAY_ERROR') {
    super(message);
    this.statusCode = statusCode;
    this.code = code;
    this.name = this.constructor.name;
  }
}

class AuthenticationError extends GatewayError {
  constructor(message = 'Authentication required') {
    super(message, 401, 'AUTH_REQUIRED');
  }
}

class ForbiddenError extends GatewayError {
  constructor(message = 'Access forbidden') {
    super(message, 403, 'FORBIDDEN');
  }
}

class RateLimitError extends GatewayError {
  constructor(retryAfter = 60) {
    super('Rate limit exceeded', 429, 'RATE_LIMITED');
    this.retryAfter = retryAfter;
  }
}

class UpstreamError extends GatewayError {
  constructor(provider, statusCode, message) {
    super(`Upstream error from ${provider}: ${message}`, 502, 'UPSTREAM_ERROR');
    this.provider = provider;
    this.upstreamStatus = statusCode;
  }
}

class TimeoutError extends GatewayError {
  constructor(provider, timeoutMs) {
    super(`Request to ${provider} timed out after ${timeoutMs}ms`, 504, 'TIMEOUT');
    this.provider = provider;
  }
}

module.exports = { GatewayError, AuthenticationError, ForbiddenError, RateLimitError, UpstreamError, TimeoutError };
