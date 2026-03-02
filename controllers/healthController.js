const os = require('os');

class HealthController {
  static check(req, res) {
    res.json({
      status: 'healthy',
      service: 'api-gateway',
      version: require('../package.json').version,
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    });
  }

  static detailed(req, res) {
    const mem = process.memoryUsage();
    res.json({
      status: 'healthy',
      service: 'api-gateway',
      uptime: process.uptime(),
      memory: {
        heapUsed: Math.round(mem.heapUsed / 1024 / 1024) + ' MB',
        heapTotal: Math.round(mem.heapTotal / 1024 / 1024) + ' MB',
        rss: Math.round(mem.rss / 1024 / 1024) + ' MB',
      },
      system: {
        platform: os.platform(),
        cpus: os.cpus().length,
        freeMemory: Math.round(os.freemem() / 1024 / 1024) + ' MB',
        loadAvg: os.loadavg(),
      },
      timestamp: new Date().toISOString(),
    });
  }

  static readiness(req, res) { res.json({ ready: true }); }
  static liveness(req, res) { res.json({ alive: true, pid: process.pid }); }
}

module.exports = HealthController;
