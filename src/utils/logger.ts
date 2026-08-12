import { AppConfig } from '$/configs/config';

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

class LoggerService {
  private shouldLog(level: LogLevel): boolean {
    const levels: Record<LogLevel, number> = {
      debug: 0,
      info: 1,
      warn: 2,
      error: 3,
    };
    const currentLevel = levels[AppConfig.LOG_LEVEL] ?? 1;
    return levels[level] >= currentLevel;
  }

  debug(message: string, data?: unknown) {
    if (AppConfig.ENVIRONMENT === 'production') {
      return;
    }
    if (this.shouldLog('debug')) {
      console.log(`[DEBUG] ${message}`, data ?? '');
    }
  }

  info(message: string, data?: unknown) {
    if (AppConfig.ENVIRONMENT === 'production') {
      return;
    }
    if (this.shouldLog('info')) {
      console.info(`[INFO] ${message}`, data ?? '');
    }
  }

  warn(message: string, data?: unknown) {
    if (this.shouldLog('warn')) {
      console.warn(`[WARN] ${message}`, data ?? '');
    }
  }

  error(message: string, error?: unknown) {
    if (this.shouldLog('error')) {
      console.error(`[ERROR] ${message}`, error ?? '');
    }
  }

  captureException(error: Error, context?: Record<string, unknown>) {
    this.error(error.message, { ...context, stack: error.stack });
  }
}

export const Logger = new LoggerService();
