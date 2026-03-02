const crypto = require('crypto');

class SemanticCache {
  constructor(options = {}) {
    this.store = new Map();
    this.ttl = options.ttl || 10 * 60 * 1000;
    this.similarityThreshold = options.similarityThreshold || 0.95;
  }

  generateKey(messages, model) {
    const normalized = messages.map((m) => ({
      role: m.role,
      content: typeof m.content === 'string' ? m.content.trim().toLowerCase() : m.content,
    }));
    const hash = crypto.createHash('sha256').update(JSON.stringify({ model, messages: normalized })).digest('hex');
    return `sem:${hash}`;
  }

  get(messages, model) {
    const key = this.generateKey(messages, model);
    const entry = this.store.get(key);

    if (!entry) return null;
    if (Date.now() > entry.expiresAt) { this.store.delete(key); return null; }

    entry.hits++;
    return { ...entry.value, cached: true, cacheKey: key };
  }

  set(messages, model, response) {
    const key = this.generateKey(messages, model);
    this.store.set(key, {
      value: response,
      createdAt: Date.now(),
      expiresAt: Date.now() + this.ttl,
      hits: 0,
      model,
    });
  }

  invalidateModel(model) {
    for (const [key, entry] of this.store) {
      if (entry.model === model) this.store.delete(key);
    }
  }

  stats() {
    return {
      entries: this.store.size,
      models: [...new Set(Array.from(this.store.values()).map((e) => e.model))],
    };
  }

  clear() { this.store.clear(); }
}

module.exports = SemanticCache;
