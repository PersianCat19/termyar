import { prisma } from '../../db/prisma';

const LOOKAHEAD_HOURS = 72;

export const notificationsService = {
  list(userId: string, unreadOnly: boolean) {
    return prisma.notification.findMany({
      where: { userId, ...(unreadOnly ? { isRead: false } : {}) },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  },

  async markRead(userId: string, id: string) {
    await prisma.notification.updateMany({ where: { id, userId }, data: { isRead: true } });
  },

  markAllRead(userId: string) {
    return prisma.notification.updateMany({ where: { userId, isRead: false }, data: { isRead: true } });
  },

  unreadCount(userId: string) {
    return prisma.notification.count({ where: { userId, isRead: false } });
  },

  // یادآورهای داخل برنامه: مهلت تکالیف و امتحاناتِ نزدیک — با کلید یکتا برای جلوگیری از تکرار
  async scan(userId: string): Promise<number> {
    const now = new Date();
    const until = new Date(now.getTime() + LOOKAHEAD_HOURS * 60 * 60 * 1000);

    const [tasks, exams] = await Promise.all([
      prisma.task.findMany({
        where: { course: { term: { userId } }, status: { not: 'done' }, dueDate: { gte: now, lte: until } },
        select: { id: true, title: true, dueDate: true },
      }),
      prisma.exam.findMany({
        where: { course: { term: { userId } }, examDate: { gte: now, lte: until } },
        select: { id: true, title: true, examDate: true },
      }),
    ]);

    const candidates = [
      ...tasks.map((t) => ({ key: `task:${t.id}`, type: 'task-deadline', title: `مهلت «${t.title}» نزدیک است` })),
      ...exams.map((e) => ({ key: `exam:${e.id}`, type: 'exam', title: `امتحان «${e.title}» نزدیک است` })),
    ];
    if (candidates.length === 0) return 0;

    const existing = await prisma.notification.findMany({
      where: { userId, type: { in: ['task-deadline', 'exam'] } },
      select: { payload: true },
    });
    const seen = new Set(
      existing.flatMap((n) => {
        try {
          const parsed = JSON.parse(n.payload ?? '{}') as { key?: string };
          return parsed.key ? [parsed.key] : [];
        } catch {
          return [];
        }
      }),
    );

    const fresh = candidates.filter((c) => !seen.has(c.key));
    if (fresh.length === 0) return 0;

    const result = await prisma.notification.createMany({
      data: fresh.map((c) => ({
        userId,
        type: c.type,
        payload: JSON.stringify({ key: c.key, title: c.title }),
        isRead: false,
      })),
    });
    return result.count;
  },
};
