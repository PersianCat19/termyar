import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { Express } from 'express';

process.loadEnvFile();

let app: Express;
const agent = { cookie: '' };

const uniqueEmail = `test-${Date.now()}@termyar.test`;
const password = 'Test-Passw0rd!123';

beforeAll(async () => {
  ({ default: app } = await import('../src/app'));
});

afterAll(async () => {
  const { prisma } = await import('../src/db/prisma');
  await prisma.user.deleteMany({ where: { email: uniqueEmail } });
  await prisma.$disconnect();
});

function extractSetCookie(res: { headers: Record<string, unknown> }): void {
  const raw = res.headers['set-cookie'];
  const cookies = Array.isArray(raw) ? raw : raw ? [String(raw)] : [];
  agent.cookie = cookies.map((c) => c.split(';')[0]).join('; ');
}

describe('auth flow', () => {
  it('registers a new user and returns access token', async () => {
    const supertest = (await import('supertest')).default;
    const res = await supertest(app).post('/api/auth/register').send({
      email: uniqueEmail,
      password,
      displayName: 'کاربر تست',
    });
    expect(res.status).toBe(201);
    expect(res.body.accessToken).toBeTypeOf('string');
    expect(res.body.user.email).toBe(uniqueEmail);
    expect(res.body.user).not.toHaveProperty('passwordHash');
    extractSetCookie(res);
    expect(agent.cookie).toContain('termyar_rt=');
  });

  it('rejects duplicate registration', async () => {
    const supertest = (await import('supertest')).default;
    const res = await supertest(app).post('/api/auth/register').send({
      email: uniqueEmail,
      password,
      displayName: 'کاربر تکراری',
    });
    expect(res.status).toBe(409);
  });

  it('rejects invalid input with 400', async () => {
    const supertest = (await import('supertest')).default;
    const res = await supertest(app).post('/api/auth/register').send({ email: 'bad', password: '123' });
    expect(res.status).toBe(400);
  });

  it('logs in and /me returns the user with bearer token', async () => {
    const supertest = (await import('supertest')).default;
    const login = await supertest(app).post('/api/auth/login').send({ email: uniqueEmail, password });
    expect(login.status).toBe(200);
    extractSetCookie(login);

    const me = await supertest(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${login.body.accessToken}`);
    expect(me.status).toBe(200);
    expect(me.body.user.email).toBe(uniqueEmail);
  });

  it('refreshes token via cookie and rotates it', async () => {
    const supertest = (await import('supertest')).default;
    const login = await supertest(app).post('/api/auth/login').send({ email: uniqueEmail, password });
    extractSetCookie(login);

    const res = await supertest(app).post('/api/auth/refresh').set('Cookie', agent.cookie);
    expect(res.status).toBe(200);
    expect(res.body.accessToken).toBeTypeOf('string');
    const newCookie = (res.headers['set-cookie'] as string[]).map((c) => c.split(';')[0]).join('; ');
    expect(newCookie).not.toEqual(agent.cookie);
    agent.cookie = newCookie;
  });

  it('detects refresh token reuse and revokes all sessions', async () => {
    const supertest = (await import('supertest')).default;
    const login = await supertest(app).post('/api/auth/login').send({ email: uniqueEmail, password });
    extractSetCookie(login);
    const firstCookie = agent.cookie;

    const first = await supertest(app).post('/api/auth/refresh').set('Cookie', firstCookie);
    expect(first.status).toBe(200);

    // استفاده مجدد از کوکی قبلیِ چرخانده‌شده
    const reuse = await supertest(app).post('/api/auth/refresh').set('Cookie', firstCookie);
    expect(reuse.status).toBe(401);

    // حتی کوکی جدید هم باطل شده است
    const rotatedCookie = (first.headers['set-cookie'] as string[]).map((c) => c.split(';')[0]).join('; ');
    const afterReuse = await supertest(app).post('/api/auth/refresh').set('Cookie', rotatedCookie);
    expect(afterReuse.status).toBe(401);
  });

  it('logout revokes the session', async () => {
    const supertest = (await import('supertest')).default;
    const login = await supertest(app).post('/api/auth/login').send({ email: uniqueEmail, password });
    extractSetCookie(login);

    const out = await supertest(app).post('/api/auth/logout').set('Cookie', agent.cookie);
    expect(out.status).toBe(200);

    const refreshed = await supertest(app).post('/api/auth/refresh').set('Cookie', agent.cookie);
    expect(refreshed.status).toBe(401);
  });
});
