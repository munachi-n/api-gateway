const axios = require('axios');
const config = require('../config');
const providers = require('../config/providers');
const { UpstreamError, TimeoutError } = require('../utils/errors');

class ProxyService {
  constructor(options = {}) {
    this.timeout = options.timeout || config.proxy.timeout;
    this.maxRetries = options.maxRetries || config.proxy.maxRetries;
    this.retryDelay = options.retryDelay || config.proxy.retryDelay;
  }

  async forward(providerName, path, options = {}) {
    const provider = providers[providerName];
    if (!provider) throw new UpstreamError(providerName, 400, 'Unknown provider');

    const url = `${provider.baseUrl}${path}`;
    const headers = { ...options.headers };

    if (options.apiKey) {
      headers[provider.headerAuth] = `${provider.headerPrefix}${options.apiKey}`;
    }

    return this._requestWithRetry(url, {
      method: options.method || 'POST',
      headers,
      data: options.body,
      timeout: options.timeout || provider.defaultTimeout || this.timeout,
      providerName,
    });
  }

  async _requestWithRetry(url, options, attempt = 1) {
    try {
      const startTime = Date.now();
      const response = await axios({
        method: options.method,
        url,
        headers: options.headers,
        data: options.data,
        timeout: options.timeout,
        validateStatus: () => true,
      });

      const duration = Date.now() - startTime;

      return {
        status: response.status,
        headers: response.headers,
        data: response.data,
        duration,
        provider: options.providerName,
        attempts: attempt,
      };
    } catch (error) {
      if (error.code === 'ECONNABORTED' || error.code === 'ETIMEDOUT') {
        if (attempt < this.maxRetries) {
          await this._sleep(this.retryDelay * Math.pow(2, attempt - 1));
          return this._requestWithRetry(url, options, attempt + 1);
        }
        throw new TimeoutError(options.providerName, options.timeout);
      }

      if (attempt < this.maxRetries && this._isRetryable(error)) {
        await this._sleep(this.retryDelay * Math.pow(2, attempt - 1));
        return this._requestWithRetry(url, options, attempt + 1);
      }

      throw new UpstreamError(options.providerName, error.response?.status || 502, error.message);
    }
  }

  _isRetryable(error) {
    if (!error.response) return true;
    return error.response.status >= 500 || error.response.status === 429;
  }

  _sleep(ms) { return new Promise((r) => setTimeout(r, ms)); }
}

module.exports = ProxyService;
