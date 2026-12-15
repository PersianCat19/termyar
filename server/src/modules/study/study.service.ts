import { z } from 'zod';
import { prisma } from '../../db/prisma';
import { assertCourseOwned, assertStudySessionOwned, assertTaskOwned } from '../../common/ownership';

export const sessionSchema = z
  .object({
    courseId: z.string().optional(),
    taskId: z.string().optional(),
    plannedStart: z.coerce.date(),
    plannedEnd: z.coerce.date(),
  })
  .refine((d) => d.plannedStart < d.plannedEnd, { message: 'پایان جلسه باید بعد از شروع باشد' });

export const sessionUpdateSchema = z.object({
  status: z.enum(['planned', 'done', 'missed']).optional(),
  actualMinutes: z.coerce.number().int().min(0).max(24 * 60).optional(),
});

export const studyService = {
  async list(userId: string, from?: Date, to?: Date) {
    return prisma.studySession.findMany({
      where: {
        userId,
        ...(from || to ? { plannedStart: { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) } } : {}),
      },
      orderBy: { plannedStart: 'asc' },
      include: {
        course: { select: { id: true, name: true, color: true } },
        task: { select: { id: true, title: true } },
      },
    });
  },

  async create(userId: string, data: z.infer<typeof sessionSchema>) {
    if (data.courseId) await assertCourseOwned(data.courseId, userId);
    if (data.taskId) await assertTaskOwned(data.taskId, userId);
    return prisma.studySession.create({ data: { ...data, userId } });
  },

  async update(userId: string, id: string, data: z.infer<typeof sessionUpdateSchema>) {
    await assertStudySessionOwned(id, userId);
    return prisma.studySession.update({ where: { id }, data });
  },

  async remove(userId: string, id: string) {
    await assertStudySessionOwned(id, userId);
    await prisma.studySession.delete({ where: { id } });
  },
};
