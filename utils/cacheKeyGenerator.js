const crypto = require('crypto');

class CacheKeyGenerator {
  static generate(provider, path, body, options = {}) {
    const parts = [provider, path];

    if (body) {
      const normalized = this._normalizeBody(body, options.ignoreFields || []);
      parts.push(this._hash(JSON.stringify(normalized)));
    }

    return parts.join(':');
  }

  static generateForAI(provider, model, messages) {
    const msgHash = this._hash(JSON.stringify(messages));
    return `ai:${provider}:${model || 'default'}:${msgHash}`;
  }

  static _normalizeBody(body, ignoreFields) {
    const sorted = {};
    Object.keys(body).sort().forEach((key) => {
      if (!ignoreFields.includes(key)) {
        sorted[key] = body[key];
      }
    });
    return sorted;
  }

  static _hash(str) {
    return crypto.createHash('sha256').update(str).digest('hex').substring(0, 16);
  }
}

module.exports = CacheKeyGenerator;
