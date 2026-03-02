require('dotenv').config();

module.exports = {
  port: parseInt(process.env.PORT) || 4000,
  nodeEnv: process.env.NODE_ENV || 'development',
  gatewaySecret: process.env.GATEWAY_SECRET || 'dev-secret',
  proxy: {
    timeout: parseInt(process.env.PROXY_TIMEOUT) || 30000,
    maxRetries: parseInt(process.env.PROXY_MAX_RETRIES) || 3,
    retryDelay: parseInt(process.env.PROXY_RETRY_DELAY) || 1000,
  },
  cache: {
    enabled: process.env.CACHE_ENABLED !== 'false',
    ttl: parseInt(process.env.CACHE_TTL) || 300000,
    maxSize: parseInt(process.env.CACHE_MAX_SIZE) || 500,
  },
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW) || 60000,
    maxRequests: parseInt(process.env.RATE_LIMIT_MAX) || 100,
  },
  usage: {
    trackTokens: process.env.USAGE_TRACK_TOKENS !== 'false',
    storageDir: process.env.USAGE_STORAGE_DIR || './data/usage',
  },
  logging: {
    level: process.env.LOG_LEVEL || 'INFO',
    logToFile: process.env.LOG_TO_FILE === 'true',
    logDir: process.env.LOG_DIR || './logs',
  },
};
