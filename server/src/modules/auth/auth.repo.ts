import { prisma } from '../../db/prisma';

export const authRepo = {
  findUserByEmail(email: string) {
    return prisma.user.findUnique({ where: { email } });
  },
  findUserById(id: string) {
    return prisma.user.findUnique({
      where: { id },
      select: { id: true, email: true, displayName: true, role: true, theme: true, digitLocale: true },
    });
  },
  createUser(data: { email: string; passwordHash: string; displayName: string }) {
    return prisma.user.create({ data });
  },
  insertRefreshToken(data: { userId: string; tokenHash: string; expiresAt: Date }) {
    return prisma.refreshToken.create({ data });
  },
  findRefreshToken(tokenHash: string) {
    return prisma.refreshToken.findUnique({ where: { tokenHash } });
  },
  revokeRefreshToken(id: string) {
    return prisma.refreshToken.update({ where: { id }, data: { revokedAt: new Date() } });
  },
  revokeAllUserTokens(userId: string) {
    return prisma.refreshToken.updateMany({
      where: { userId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
  },
  deleteExpiredTokens(now: Date) {
    return prisma.refreshToken.deleteMany({ where: { expiresAt: { lt: now } } });
  },
};
