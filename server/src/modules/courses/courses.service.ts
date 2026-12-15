import { z } from 'zod';
import { prisma } from '../../db/prisma';
import { assertCourseOwned, assertTermOwned } from '../../common/ownership';

export const courseSchema = z.object({
  name: z.string().min(2).max(80),
  color: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, 'رنگ باید hex معتبر باشد')
    .default('#2F6F5E'),
  unitCount: z.coerce.number().int().min(0).max(20).default(2),
  teacherName: z.string().max(80).optional(),
});

export const courseUpdateSchema = courseSchema.partial();

export const coursesService = {
  listByTerm(userId: string, termId: string) {
    return prisma.course.findMany({
      where: { term: { id: termId, userId } },
      orderBy: { name: 'asc' },
      include: { _count: { select: { tasks: true, exams: true } } },
    });
  },

  listByActiveTerm(userId: string) {
    return prisma.course.findMany({
      where: { term: { userId, isActive: true } },
      orderBy: { name: 'asc' },
      include: { term: { select: { title: true } } },
    });
  },

  async create(userId: string, termId: string, data: z.infer<typeof courseSchema>) {
    await assertTermOwned(termId, userId);
    return prisma.course.create({ data: { ...data, termId } });
  },

  async update(userId: string, id: string, data: z.infer<typeof courseUpdateSchema>) {
    await assertCourseOwned(id, userId);
    return prisma.course.update({ where: { id }, data });
  },

  async remove(userId: string, id: string) {
    await assertCourseOwned(id, userId);
    await prisma.course.delete({ where: { id } });
  },

  async detail(userId: string, id: string) {
    const course = await assertCourseOwned(id, userId);
    const [openTasks, doneTasks, exams, studyMinutes] = await Promise.all([
      prisma.task.count({ where: { courseId: id, status: { not: 'done' } } }),
      prisma.task.count({ where: { courseId: id, status: 'done' } }),
      prisma.exam.findMany({ where: { courseId: id }, orderBy: { examDate: 'asc' } }),
      prisma.studySession.aggregate({
        where: { courseId: id, status: 'done' },
        _sum: { actualMinutes: true },
      }),
    ]);
    const total = openTasks + doneTasks;
    return {
      course,
      stats: {
        totalTasks: total,
        doneTasks,
        openTasks,
        progress: total === 0 ? 0 : Math.round((doneTasks / total) * 100),
        studyMinutes: studyMinutes._sum.actualMinutes ?? 0,
        exams,
      },
    };
  },
};
