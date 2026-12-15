import { Router } from 'express';
import type { Request, Response, NextFunction } from 'express';
import { env } from '../../config/env';
import { requireAuth } from '../../middlewares/auth';
import { ApiError } from '../../utils/api-error';
import { authRepo } from './auth.repo';
import { authService } from './auth.service';
import { loginSchema, registerSchema } from './auth.schemas';

const REFRESH_COOKIE = 'termyar_rt';

const router = Router();

function setRefreshCookie(res: Response, token: string): void {
  res.cookie(REFRESH_COOKIE, token, {
    httpOnly: true,
    secure: env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/api/auth',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
}

function clearRefreshCookie(res: Response): void {
  res.clearCookie(REFRESH_COOKIE, { httpOnly: true, secure: env.NODE_ENV === 'production', sameSite: 'lax', path: '/api/auth' });
}

const asyncHandler = (fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>) =>
  (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };

router.post(
  '/register',
  asyncHandler(async (req, res) => {
    const input = registerSchema.parse(req.body);
    const session = await authService.register(input);
    setRefreshCookie(res, session.refreshToken);
    res.status(201).json({ accessToken: session.accessToken, user: session.user });
  }),
);

router.post(
  '/login',
  asyncHandler(async (req, res) => {
    const input = loginSchema.parse(req.body);
    const session = await authService.login(input);
    setRefreshCookie(res, session.refreshToken);
    res.json({ accessToken: session.accessToken, user: session.user });
  }),
);

router.post(
  '/refresh',
  asyncHandler(async (req, res) => {
    const token = req.cookies?.[REFRESH_COOKIE];
    if (!token) {
      throw ApiError.unauthorized('کوکی تازه‌سازی وجود ندارد');
    }
    const session = await authService.refresh(token);
    setRefreshCookie(res, session.refreshToken);
    res.json({ accessToken: session.accessToken, user: session.user });
  }),
);

router.post(
  '/logout',
  asyncHandler(async (req, res) => {
    await authService.logout(req.cookies?.[REFRESH_COOKIE]);
    clearRefreshCookie(res);
    res.json({ message: 'خروج انجام شد' });
  }),
);

router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    const user = await authRepo.findUserById(req.userId as string);
    if (!user) throw ApiError.notFound('کاربر یافت نشد');
    res.json({ user });
  }),
);

export default router;
