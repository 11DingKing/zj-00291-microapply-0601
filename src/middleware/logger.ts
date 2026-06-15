import morgan from 'morgan';
import { IncomingMessage } from 'http';

morgan.token('body', (req: IncomingMessage) => {
  if (req.method === 'POST' || req.method === 'PUT') {
    const body = (req as IncomingMessage & { body?: unknown }).body;
    return body ? JSON.stringify(body) : '';
  }
  return '';
});

export const requestLogger = morgan(':method :url :status :response-time ms - :res[content-length] :body');

export const logger = {
  info: (message: string, data?: unknown) => {
    console.log(`[INFO] ${new Date().toISOString()} - ${message}`, data ? JSON.stringify(data) : '');
  },
  error: (message: string, error?: unknown) => {
    console.error(`[ERROR] ${new Date().toISOString()} - ${message}`, error);
  },
  warn: (message: string, data?: unknown) => {
    console.warn(`[WARN] ${new Date().toISOString()} - ${message}`, data ? JSON.stringify(data) : '');
  }
};
