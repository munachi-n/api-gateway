class Router {
    constructor() {
        this.routes = [];
    }

    addRoute(method, path, handler, options = {}) {
        this.routes.push({
            method: method.toUpperCase(),
            path,
            handler,
            plugins: options.plugins || [],
            timeout: options.timeout || 30000
        });
        
        return this;
    }

    get(path, handler, options) {
        return this.addRoute('GET', path, handler, options);
    }

    post(path, handler, options) {
        return this.addRoute('POST', path, handler, options);
    }

    put(path, handler, options) {
        return this.addRoute('PUT', path, handler, options);
    }

    delete(path, handler, options) {
        return this.addRoute('DELETE', path, handler, options);
    }

    match(method, path) {
        for (const route of this.routes) {
            if (route.method !== method.toUpperCase()) continue;
            
            const pattern = route.path
                .replace(/:(\w+)/g, '([^/]+)')
                .replace(/\*/g, '.*');
            
            const regex = new RegExp(`^${pattern}$`);
            if (regex.test(path)) {
                return route;
            }
        }
        
        return null;
    }
}

class LoadBalancer {
    constructor(strategy = 'round-robin') {
        this.strategy = strategy;
        this.upstreams = new Map();
        this.currentIndex = new Map();
    }

    addUpstream(name, targets) {
        this.upstreams.set(name, targets);
        this.currentIndex.set(name, 0);
    }

    getTarget(upstreamName) {
        const targets = this.upstreams.get(upstreamName);
        
        if (!targets || targets.length === 0) {
            return null;
        }
        
        if (this.strategy === 'round-robin') {
            const index = this.currentIndex.get(upstreamName) || 0;
            const target = targets[index];
            this.currentIndex.set(upstreamName, (index + 1) % targets.length);
            return target;
        }
        
        if (this.strategy === 'random') {
            return targets[Math.floor(Math.random() * targets.length)];
        }
        
        return targets[0];
    }

    removeUpstream(name) {
        this.upstreams.delete(name);
        this.currentIndex.delete(name);
    }
}

module.exports = { Router, LoadBalancer };
