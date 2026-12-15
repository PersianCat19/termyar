import { z } from 'zod';
import { prisma } from '../../db/prisma';
import { assertCourseOwned, assertExamOwned, assertReadinessItemOwned } from '../../common/ownership';

export const examSchema = z.object({
  title: z.string().min(1).max(120),
  examDate: z.coerce.date(),
});

export const readinessItemSchema = z.object({ topic: z.string().min(1).max(120) });

export const examsService = {
  list(userId: string) {
    return prisma.exam.findMany({
      where: { course: { term: { userId } } },
      orderBy: { examDate: 'asc' },
      include: { course: { select: { id: true, name: true, color: true } }, items: true },
    });
  },

  upcoming(userId: string, days = 30) {
    const now = new Date();
    const to = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    return this.list(userId).then((all) => all.filter((e) => e.examDate >= now && e.examDate <= to));
  },

  async create(userId: string, courseId: string, data: z.infer<typeof examSchema>) {
    await assertCourseOwned(courseId, userId);
    return prisma.exam.create({ data: { ...data, courseId } });
  },

  async update(userId: string, id: string, data: z.infer<typeof examSchema>) {
    await assertExamOwned(id, userId);
    return prisma.exam.update({ where: { id }, data });
  },

  async remove(userId: string, id: string) {
    await assertExamOwned(id, userId);
    await prisma.exam.delete({ where: { id } });
  },

  async addItem(userId: string, examId: string, data: z.infer<typeof readinessItemSchema>) {
    await assertExamOwned(examId, userId);
    return prisma.readinessItem.create({ data: { ...data, examId } });
  },

  async toggleItem(userId: string, itemId: string, isDone: boolean) {
    await assertReadinessItemOwned(itemId, userId);
    return prisma.readinessItem.update({ where: { id: itemId }, data: { isDone } });
  },

  async removeItem(userId: string, itemId: string) {
    await assertReadinessItemOwned(itemId, userId);
    await prisma.readinessItem.delete({ where: { id: itemId } });
  },

  async readinessProgress(examId: string) {
    const [done, total] = await Promise.all([
      prisma.readinessItem.count({ where: { examId, isDone: true } }),
      prisma.readinessItem.count({ where: { examId } }),
    ]);
    return { done, total };
  },
};
