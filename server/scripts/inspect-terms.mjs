import { PrismaClient } from '@prisma/client';

const p = new PrismaClient();
const users = await p.user.findMany({
  select: { email: true, terms: { select: { title: true, isActive: true, courses: { select: { name: true } } } } },
});
for (const u of users) {
  console.log('user:', u.email);
  for (const t of u.terms) {
    console.log('  term:', t.title, '| isActive:', t.isActive, '| courses:', t.courses.map((c) => c.name).join(', ') || '-');
  }
}
await p.$disconnect();
