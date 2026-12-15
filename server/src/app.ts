import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { env } from './config/env';
import authRouter from './modules/auth/auth.router';
import termsRouter from './modules/terms/terms.router';
import coursesRouter from './modules/courses/courses.router';
import tasksRouter from './modules/tasks/tasks.router';
import examsRouter from './modules/exams/exams.router';
import studyRouter from './modules/study/study.router';
import { notificationsRouter } from './modules/notifications/notifications.router';
import { reportsRouter } from './modules/reports/reports.router';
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

app.use('/api/terms', termsRouter);
app.use('/api/courses', coursesRouter);
app.use('/api/tasks', tasksRouter);
app.use('/api/exams', examsRouter);
app.use('/api/study', studyRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/reports', reportsRouter);

app.use((_req, res) => {
  res.status(404).json({ message: 'مسیر یافت نشد' });
});

app.use(errorHandler);

export default app;
