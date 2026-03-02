const fastify = require('fastify')({ logger: true });

class PluginManager {
    constructor() {
        this.plugins = new Map();
    }

    register(name, plugin, options = {}) {
        if (this.plugins.has(name)) {
            throw new Error(`Plugin ${name} already registered`);
        }
        
        this.plugins.set(name, {
            name,
            plugin,
            options,
            enabled: true
        });
        
        return this;
    }

    unregister(name) {
        this.plugins.delete(name);
    }

    getPlugin(name) {
        return this.plugins.get(name);
    }

    listPlugins() {
        return Array.from(this.plugins.values()).map(p => ({
            name: p.name,
            enabled: p.enabled
        }));
    }

    async executePlugin(request, reply, pluginName) {
        const plugin = this.plugins.get(pluginName);
        
        if (!plugin || !plugin.enabled) {
            return null;
        }
        
        if (typeof plugin.plugin === 'function') {
            return await plugin.plugin(request, reply, plugin.options);
        }
        
        return null;
    }
}

class RateLimitPlugin {
    constructor(options = {}) {
        this.max = options.max || 100;
        this.window = options.window || 60000;
        this.store = new Map();
    }

    async handle(request, reply) {
        const key = request.ip || 'default';
        const now = Date.now();
        
        if (!this.store.has(key)) {
            this.store.set(key, []);
        }
        
        const requests = this.store.get(key).filter(t => now - t < this.window);
        this.store.set(key, requests);
        
        if (requests.length >= this.max) {
            reply.code(429).send({ error: 'Too many requests' });
            return false;
        }
        
        requests.push(now);
        return true;
    }
}

class CachePlugin {
    constructor(options = {}) {
        this.ttl = options.ttl || 300000;
        this.cache = new Map();
    }

    async handle(request, reply) {
        const key = request.url;
        
        if (this.cache.has(key)) {
            const cached = this.cache.get(key);
            if (Date.now() - cached.timestamp < this.ttl) {
                reply.send(cached.data);
                return false;
            }
        }
        
        reply.addHook('onSend', async (r, payload) => {
            this.cache.set(key, {
                data: payload,
                timestamp: Date.now()
            });
        });
        
        return true;
    }
}

class LoggingPlugin {
    constructor(options = {}) {
        this.logLevel = options.level || 'info';
    }

    async handle(request, reply) {
        console.log(`[${this.logLevel}] ${request.method} ${request.url}`);
        return true;
    }
}

module.exports = {
    PluginManager,
    RateLimitPlugin,
    CachePlugin,
    LoggingPlugin
};
