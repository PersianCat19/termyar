import { z } from 'zod';
import { prisma } from '../../db/prisma';
import { ApiError } from '../../utils/api-error';
import { assertTermOwned } from '../../common/ownership';

const termBase = z.object({
  title: z.string().min(2).max(80),
  startDate: z.coerce.date(),
  endDate: z.coerce.date(),
});

export const termSchema = termBase.refine((d) => d.startDate <= d.endDate, {
  message: 'تاریخ پایان باید بعد از شروع باشد',
});

export const termUpdateSchema = termBase.partial();

export const termsService = {
  list(userId: string) {
    return prisma.term.findMany({
      where: { userId },
      orderBy: { startDate: 'desc' },
      include: { _count: { select: { courses: true } } },
    });
  },

  async create(userId: string, data: z.infer<typeof termSchema>) {
    return prisma.term.create({ data: { ...data, userId } });
  },

  async update(userId: string, id: string, data: z.infer<typeof termUpdateSchema>) {
    await assertTermOwned(id, userId);
    return prisma.term.update({ where: { id }, data });
  },

  async activate(userId: string, id: string) {
    await assertTermOwned(id, userId);
    return prisma.$transaction([
      prisma.term.updateMany({ where: { userId }, data: { isActive: false } }),
      prisma.term.update({ where: { id }, data: { isActive: true } }),
    ]);
  },

  async remove(userId: string, id: string) {
    await assertTermOwned(id, userId);
    await prisma.term.delete({ where: { id } });
  },
};
