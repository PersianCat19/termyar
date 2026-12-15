import { prisma } from '../../db/prisma';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

export const reportsService = {
  // نمای کلی گزارش‌ها برای یک ترم (یا ترم فعال) — همه محاسبات سمت سرور
  async overview(userId: string, termId?: string) {
    const term = await resolveTerm(userId, termId);
    if (!term) return null;

    const courses = await prisma.course.findMany({
      where: { termId: term.id },
      orderBy: { name: 'asc' },
      select: {
        id: true,
        name: true,
        color: true,
        unitCount: true,
        tasks: { select: { status: true, dueDate: true } },
        studySessions: { where: { status: 'done' }, select: { actualMinutes: true } },
        exams: { where: { examDate: { gte: new Date() } }, select: { id: true, title: true, examDate: true } },
      },
    });

    const weekAgo = new Date(Date.now() - 7 * MS_PER_DAY);
    const weeklyStudyMinutes = await prisma.studySession.aggregate({
      where: { userId, status: 'done', plannedStart: { gte: weekAgo } },
      _sum: { actualMinutes: true },
    });

    const perCourse = courses.map((course) => {
      const total = course.tasks.length;
      const done = course.tasks.filter((t) => t.status === 'done').length;
      const onTime = course.tasks.filter(
        (t) => t.status === 'done' && t.dueDate && new Date(t.dueDate) >= weekAgo,
      ).length;
      return {
        id: course.id,
        name: course.name,
        color: course.color,
        unitCount: course.unitCount,
        totalTasks: total,
        doneTasks: done,
        progressPct: total === 0 ? 0 : Math.round((done / total) * 100),
        weeklyOnTimeTasks: onTime,
        weeklyStudyMinutes: course.studySessions.reduce((sum, s) => sum + (s.actualMinutes ?? 0), 0),
        upcomingExams: course.exams,
      };
    });

    const allTasks = courses.flatMap((c) => c.tasks);
    const byStatus = { todo: 0, doing: 0, done: 0, late: 0 } as Record<string, number>;
    for (const t of allTasks) byStatus[t.status] = (byStatus[t.status] ?? 0) + 1;

    return {
      term: { id: term.id, title: term.title, startDate: term.startDate, endDate: term.endDate },
      totalTasks: allTasks.length,
      tasksByStatus: byStatus,
      weeklyStudyMinutes: weeklyStudyMinutes._sum.actualMinutes ?? 0,
      courses: perCourse,
    };
  },
};

async function resolveTerm(userId: string, termId?: string) {
  if (termId) {
    return prisma.term.findFirst({ where: { id: termId, userId } });
  }
  return prisma.term.findFirst({
    where: { userId, isActive: true },
    orderBy: { startDate: 'desc' },
  });
}
