const defaultProviders = require('../config/providers');

class ProviderRegistry {
  constructor() {
    this.providers = new Map();
    Object.entries(defaultProviders).forEach(([key, config]) => {
      this.providers.set(key, { ...config, status: 'active', addedAt: new Date().toISOString() });
    });
  }

  get(name) { return this.providers.get(name) || null; }

  register(name, config) {
    this.providers.set(name, { ...config, status: 'active', addedAt: new Date().toISOString() });
  }

  unregister(name) { this.providers.delete(name); }

  list() {
    return Array.from(this.providers.entries()).map(([key, config]) => ({
      id: key, name: config.name, status: config.status, models: config.models || [],
    }));
  }

  setStatus(name, status) {
    const provider = this.providers.get(name);
    if (provider) provider.status = status;
  }

  getActive() {
    return this.list().filter((p) => p.status === 'active');
  }

  has(name) { return this.providers.has(name); }
}

module.exports = new ProviderRegistry();
