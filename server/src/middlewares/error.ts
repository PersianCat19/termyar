import type { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { ApiError } from '../utils/api-error';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction): void {
  if (err instanceof ApiError) {
    res.status(err.status).json({ message: err.message });
    return;
  }
  if (err instanceof ZodError) {
    res.status(400).json({ message: 'داده‌های ورودی نامعتبر است', details: err.flatten().fieldErrors });
    return;
  }
  console.error(err);
  res.status(500).json({ message: 'خطای داخلی سرور' });
}
