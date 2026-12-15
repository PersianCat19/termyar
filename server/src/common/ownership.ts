import { prisma } from '../db/prisma';
import { ApiError } from '../utils/api-error';

export async function assertTermOwned(termId: string, userId: string) {
  const term = await prisma.term.findUnique({ where: { id: termId } });
  if (!term || term.userId !== userId) throw ApiError.notFound('ترم یافت نشد');
  return term;
}

export async function assertCourseOwned(courseId: string, userId: string) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: { term: { select: { userId: true } } },
  });
  if (!course || course.term.userId !== userId) throw ApiError.notFound('درس یافت نشد');
  return course;
}

export async function assertTaskOwned(taskId: string, userId: string) {
  const task = await prisma.task.findUnique({
    where: { id: taskId },
    include: { course: { include: { term: { select: { userId: true } } } } },
  });
  if (!task || task.course.term.userId !== userId) throw ApiError.notFound('تکلیف یافت نشد');
  return task;
}

export async function assertSubtaskOwned(subtaskId: string, userId: string) {
  const subtask = await prisma.subtask.findUnique({
    where: { id: subtaskId },
    include: { task: { include: { course: { include: { term: { select: { userId: true } } } } } } },
  });
  if (!subtask || subtask.task.course.term.userId !== userId) throw ApiError.notFound('زیرکار یافت نشد');
  return subtask;
}

export async function assertExamOwned(examId: string, userId: string) {
  const exam = await prisma.exam.findUnique({
    where: { id: examId },
    include: { course: { include: { term: { select: { userId: true } } } } },
  });
  if (!exam || exam.course.term.userId !== userId) throw ApiError.notFound('امتحان یافت نشد');
  return exam;
}

export async function assertReadinessItemOwned(itemId: string, userId: string) {
  const item = await prisma.readinessItem.findUnique({
    where: { id: itemId },
    include: { exam: { include: { course: { include: { term: { select: { userId: true } } } } } } },
  });
  if (!item || item.exam.course.term.userId !== userId) throw ApiError.notFound('مبحث یافت نشد');
  return item;
}

export async function assertStudySessionOwned(sessionId: string, userId: string) {
  const session = await prisma.studySession.findUnique({ where: { id: sessionId } });
  if (!session || session.userId !== userId) throw ApiError.notFound('جلسه مطالعه یافت نشد');
  return session;
}
