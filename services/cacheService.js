class CacheService {
  constructor(options = {}) {
    this.ttl = options.ttl || 5 * 60 * 1000;
    this.maxSize = options.maxSize || 500;
    this.store = new Map();
    this.hits = 0;
    this.misses = 0;
  }

  get(key) {
    const entry = this.store.get(key);
    if (!entry) { this.misses++; return null; }
    if (Date.now() > entry.expiresAt) { this.store.delete(key); this.misses++; return null; }
    entry.hits++;
    entry.lastAccessed = Date.now();
    this.hits++;
    return entry.value;
  }

  set(key, value, ttl) {
    if (this.store.size >= this.maxSize) this._evict();
    this.store.set(key, {
      value,
      createdAt: Date.now(),
      expiresAt: Date.now() + (ttl || this.ttl),
      lastAccessed: Date.now(),
      hits: 0,
      size: JSON.stringify(value).length,
    });
  }

  has(key) { return this.get(key) !== null; }
  delete(key) { return this.store.delete(key); }
  clear() { this.store.clear(); this.hits = 0; this.misses = 0; }
  size() { return this.store.size; }

  stats() {
    const total = this.hits + this.misses;
    return {
      size: this.store.size,
      maxSize: this.maxSize,
      hits: this.hits,
      misses: this.misses,
      hitRate: total > 0 ? ((this.hits / total) * 100).toFixed(1) + '%' : '0%',
      memoryUsage: this._estimateMemory(),
    };
  }

  _evict() {
    let oldestKey = null, oldestTime = Infinity;
    for (const [key, entry] of this.store) {
      if (entry.lastAccessed < oldestTime) { oldestTime = entry.lastAccessed; oldestKey = key; }
    }
    if (oldestKey) this.store.delete(oldestKey);
  }

  _estimateMemory() {
    let bytes = 0;
    for (const [, entry] of this.store) bytes += entry.size;
    return `${(bytes / 1024).toFixed(1)} KB`;
  }

  cleanup() {
    const now = Date.now();
    for (const [key, entry] of this.store) {
      if (now > entry.expiresAt) this.store.delete(key);
    }
  }
}

module.exports = CacheService;
