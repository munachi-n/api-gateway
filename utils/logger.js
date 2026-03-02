const fs = require('fs');
const path = require('path');

class Logger {
  static LEVELS = { ERROR: 0, WARN: 1, INFO: 2, DEBUG: 3 };

  constructor(options = {}) {
    this.level = Logger.LEVELS[options.level] ?? Logger.LEVELS.INFO;
    this.logToFile = options.logToFile || false;
    this.logDir = options.logDir || path.join(__dirname, '..', 'logs');
    if (this.logToFile && !fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  _format(level, message, meta) {
    return { timestamp: new Date().toISOString(), level, message, ...(meta && { meta }) };
  }

  _write(entry) {
    const line = `[${entry.timestamp}] ${entry.level}: ${entry.message}`;
    console.log(line);
    if (this.logToFile) {
      const date = entry.timestamp.split('T')[0];
      const fp = path.join(this.logDir, `${date}.log`);
      fs.appendFileSync(fp, JSON.stringify(entry) + '\n');
    }
  }

  error(msg, meta) { if (this.level >= Logger.LEVELS.ERROR) this._write(this._format('ERROR', msg, meta)); }
  warn(msg, meta) { if (this.level >= Logger.LEVELS.WARN) this._write(this._format('WARN', msg, meta)); }
  info(msg, meta) { if (this.level >= Logger.LEVELS.INFO) this._write(this._format('INFO', msg, meta)); }
  debug(msg, meta) { if (this.level >= Logger.LEVELS.DEBUG) this._write(this._format('DEBUG', msg, meta)); }
}

module.exports = Logger;
