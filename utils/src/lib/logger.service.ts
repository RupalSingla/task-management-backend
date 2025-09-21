import { Injectable, LoggerService as NestLoggerService } from '@nestjs/common';

@Injectable()
export class LoggerService implements NestLoggerService {
  private readonly logger = new LoggerService();

  log(message: any, context?: string) {
    console.log(`[${new Date().toISOString()}] ${context ? `[${context}] ` : ''}${message}`);
  }

  error(message: any, trace?: string, context?: string) {
    console.error(`[${new Date().toISOString()}] ${context ? `[${context}] ` : ''}${message}`);
    if (trace) {
      console.error(trace);
    }
  }

  warn(message: any, context?: string) {
    console.warn(`[${new Date().toISOString()}] ${context ? `[${context}] ` : ''}${message}`);
  }

  debug(message: any, context?: string) {
    if (process.env.NODE_ENV !== 'production') {
      console.debug(`[${new Date().toISOString()}] ${context ? `[${context}] ` : ''}${message}`);
    }
  }

  verbose(message: any, context?: string) {
    if (process.env.NODE_ENV !== 'production') {
      console.log(`[${new Date().toISOString()}] ${context ? `[${context}] ` : ''}${message}`);
    }
  }
}
