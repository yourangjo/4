/**
 * Logger Utility
 * Simple logging with timestamps and levels
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

class Logger {
  constructor() {
    this.logDir = path.join(path.dirname(__dirname), '..', 'logs');
    this.ensureLogDirectory();
  }

  ensureLogDirectory() {
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }
  }

  getTimestamp() {
    return new Date().toISOString();
  }

  formatMessage(level, message, ...args) {
    const timestamp = this.getTimestamp();
    const formattedArgs = args.length > 0 ? ' ' + args.map(arg =>
      typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
    ).join(' ') : '';

    return `[${timestamp}] [${level}] ${message}${formattedArgs}`;
  }

  writeToFile(message) {
    try {
      const date = new Date().toISOString().split('T')[0];
      const logFile = path.join(this.logDir, `automation-${date}.log`);
      fs.appendFileSync(logFile, message + '\n', 'utf8');
    } catch (error) {
      console.error('Failed to write to log file:', error.message);
    }
  }

  info(message, ...args) {
    const formattedMessage = this.formatMessage('INFO', message, ...args);
    console.log('\x1b[36m%s\x1b[0m', formattedMessage); // Cyan
    this.writeToFile(formattedMessage);
  }

  success(message, ...args) {
    const formattedMessage = this.formatMessage('SUCCESS', message, ...args);
    console.log('\x1b[32m%s\x1b[0m', formattedMessage); // Green
    this.writeToFile(formattedMessage);
  }

  warn(message, ...args) {
    const formattedMessage = this.formatMessage('WARN', message, ...args);
    console.warn('\x1b[33m%s\x1b[0m', formattedMessage); // Yellow
    this.writeToFile(formattedMessage);
  }

  error(message, ...args) {
    const formattedMessage = this.formatMessage('ERROR', message, ...args);
    console.error('\x1b[31m%s\x1b[0m', formattedMessage); // Red
    this.writeToFile(formattedMessage);
  }

  debug(message, ...args) {
    if (process.env.DEBUG === 'true') {
      const formattedMessage = this.formatMessage('DEBUG', message, ...args);
      console.log('\x1b[35m%s\x1b[0m', formattedMessage); // Magenta
      this.writeToFile(formattedMessage);
    }
  }
}

export const logger = new Logger();
export default logger;
