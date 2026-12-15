import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { env } from './config/env';
import authRouter from './modules/auth/auth.router';
import { errorHandler } from './middlewares/error';

const app = express();
app.set('trust proxy', 1);

app.use(helmet());
app.use(cors({ origin: env.CLIENT_ORIGIN, credentials: true }));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());

app.use(
  '/api',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
  }),
);

// محدودیت شدیدتر برای نقاط احراز هویت
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'تعداد تلاش‌ها بیش از حد مجاز است؛ کمی بعد دوباره تلاش کنید' },
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'termyar-api' });
});

app.use('/api/auth', authLimiter, authRouter);

app.use((_req, res) => {
  res.status(404).json({ message: 'مسیر یافت نشد' });
});

app.use(errorHandler);

export default app;
