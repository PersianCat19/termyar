import { z } from 'zod';
import { prisma } from '../../db/prisma';
import { ApiError } from '../../utils/api-error';
import { assertCourseOwned, assertSubtaskOwned, assertTaskOwned } from '../../common/ownership';

export const taskStatuses = ['todo', 'doing', 'done', 'late'] as const;
export const taskPriorities = ['low', 'medium', 'high'] as const;
export const taskTypes = ['assignment', 'project', 'reading', 'other'] as const;

export const taskSchema = z.object({
  title: z.string().min(1).max(150),
  description: z.string().max(2000).optional(),
  type: z.enum(taskTypes).default('assignment'),
  priority: z.enum(taskPriorities).default('medium'),
  status: z.enum(taskStatuses).default('todo'),
  dueDate: z.coerce.date(),
});

export const taskUpdateSchema = taskSchema.partial();

export const subtaskSchema = z.object({ title: z.string().min(1).max(150) });

function withDerived(task: { status: string; dueDate: Date }) {
  return {
    ...task,
    isOverdue: task.status !== 'done' && task.dueDate < new Date(),
  };
}

export const tasksService = {
  async list(userId: string, filters: { status?: string; courseId?: string; priority?: string; from?: Date; to?: Date }) {
    const where = {
      course: { term: { userId } },
      ...(filters.status ? { status: filters.status } : {}),
      ...(filters.courseId ? { courseId: filters.courseId } : {}),
      ...(filters.priority ? { priority: filters.priority } : {}),
      ...(filters.from || filters.to
        ? { dueDate: { ...(filters.from ? { gte: filters.from } : {}), ...(filters.to ? { lte: filters.to } : {}) } }
        : {}),
    };
    const tasks = await prisma.task.findMany({
      where,
      orderBy: { dueDate: 'asc' },
      include: {
        course: { select: { id: true, name: true, color: true, term: { select: { isActive: true } } } },
        subtasks: { orderBy: { order: 'asc' } },
        _count: { select: { subtasks: true } },
      },
    });
    return tasks.map(withDerived);
  },

  async today(userId: string) {
    const start = new Date();
    start.setHours(0, 0, 0, 0);
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    return this.list(userId, { from: start, to: end });
  },

  async upcoming(userId: string, days = 7) {
    const now = new Date();
    const to = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
    return this.list(userId, { from: now, to });
  },

  async get(userId: string, id: string) {
    await assertTaskOwned(id, userId);
    const task = await prisma.task.findUnique({
      where: { id },
      include: {
        course: { select: { id: true, name: true, color: true } },
        subtasks: { orderBy: { order: 'asc' } },
      },
    });
    if (!task) throw ApiError.notFound('تکلیف یافت نشد');
    return withDerived(task);
  },

  async create(userId: string, courseId: string, data: z.infer<typeof taskSchema>) {
    await assertCourseOwned(courseId, userId);
    const task = await prisma.task.create({ data: { ...data, courseId } });
    return withDerived(task);
  },

  async update(userId: string, id: string, data: z.infer<typeof taskUpdateSchema>) {
    await assertTaskOwned(id, userId);
    const task = await prisma.task.update({ where: { id }, data });
    return withDerived(task);
  },

  async remove(userId: string, id: string) {
    await assertTaskOwned(id, userId);
    await prisma.task.delete({ where: { id } });
  },

  async addSubtask(userId: string, taskId: string, data: z.infer<typeof subtaskSchema>) {
    await assertTaskOwned(taskId, userId);
    const count = await prisma.subtask.count({ where: { taskId } });
    return prisma.subtask.create({ data: { ...data, taskId, order: count } });
  },

  async toggleSubtask(userId: string, subtaskId: string, isDone: boolean) {
    await assertSubtaskOwned(subtaskId, userId);
    return prisma.subtask.update({ where: { id: subtaskId }, data: { isDone } });
  },

  async removeSubtask(userId: string, subtaskId: string) {
    await assertSubtaskOwned(subtaskId, userId);
    await prisma.subtask.delete({ where: { id: subtaskId } });
  },

  async progressForCourse(courseId: string) {
    const [done, total] = await Promise.all([
      prisma.subtask.count({ where: { task: { courseId, status: { not: 'done' } }, isDone: true } }),
      prisma.subtask.count({ where: { task: { courseId, status: { not: 'done' } } } }),
    ]);
    return { done, total };
  },
};
