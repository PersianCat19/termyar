import argon2 from 'argon2';
import { env } from '../../config/env';
import { ApiError } from '../../utils/api-error';
import { signAccessToken } from '../../utils/jwt';
import { generateRefreshToken, hashToken } from '../../utils/tokens';
import { authRepo } from './auth.repo';
import type { LoginInput, RegisterInput } from './auth.schemas';

const REFRESH_TTL_DAYS = 30;

export interface IssuedSession {
  accessToken: string;
  refreshToken: string;
  user: { id: string; email: string; displayName: string; role: string; theme: string; digitLocale: string };
}

async function issueSession(userId: string, role: string): Promise<{ accessToken: string; refreshToken: string }> {
  const refreshToken = generateRefreshToken();
  const expiresAt = new Date(Date.now() + REFRESH_TTL_DAYS * 24 * 60 * 60 * 1000);
  await authRepo.insertRefreshToken({ userId, tokenHash: hashToken(refreshToken), expiresAt });
  const accessToken = signAccessToken(userId, role);
  return { accessToken, refreshToken };
}

export const authService = {
  async register(input: RegisterInput): Promise<IssuedSession> {
    const existing = await authRepo.findUserByEmail(input.email);
    if (existing) {
      throw new ApiError(409, 'این ایمیل قبلاً ثبت شده است');
    }
    const passwordHash = await argon2.hash(input.password, { type: argon2.argon2id });
    const user = await authRepo.createUser({
      email: input.email,
      passwordHash,
      displayName: input.displayName,
    });
    const tokens = await issueSession(user.id, user.role);
    return { ...tokens, user: userToPublic(user) };
  },

  async login(input: LoginInput): Promise<IssuedSession> {
    const user = await authRepo.findUserByEmail(input.email);
    if (!user || !(await argon2.verify(user.passwordHash, input.password))) {
      throw new ApiError(401, 'ایمیل یا رمز عبور اشتباه است');
    }
    const tokens = await issueSession(user.id, user.role);
    return { ...tokens, user: userToPublic(user) };
  },

  async refresh(rawRefreshToken: string): Promise<IssuedSession> {
    const tokenHash = hashToken(rawRefreshToken);
    const stored = await authRepo.findRefreshToken(tokenHash);
    if (!stored) {
      throw ApiError.unauthorized('توکن تازه‌سازی نامعتبر است');
    }
    // تشخیص استفاده مجدد: توکن قبلاً چرخانده یا باطل شده → همه نشست‌های کاربر باطل می‌شوند
    if (stored.revokedAt || stored.expiresAt < new Date()) {
      await authRepo.revokeAllUserTokens(stored.userId);
      throw ApiError.unauthorized('نشست باطل شد؛ لطفاً دوباره وارد شوید');
    }
    const user = await authRepo.findUserById(stored.userId);
    if (!user) {
      throw ApiError.unauthorized('کاربر یافت نشد');
    }
    await authRepo.deleteExpiredTokens(new Date());
    const tokens = await issueSession(user.id, user.role);
    await authRepo.revokeRefreshToken(stored.id);
    return { ...tokens, user };
  },

  async logout(rawRefreshToken: string): Promise<void> {
    if (!rawRefreshToken) return;
    const stored = await authRepo.findRefreshToken(hashToken(rawRefreshToken));
    if (stored && !stored.revokedAt) {
      await authRepo.revokeRefreshToken(stored.id);
    }
  },
};

type UserRecord = { id: string; email: string; displayName: string; role: string; theme?: string; digitLocale?: string };

function userToPublic(user: UserRecord) {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    role: user.role,
    theme: user.theme ?? 'system',
    digitLocale: user.digitLocale ?? 'fa',
  };
}
