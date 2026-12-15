import { createServer } from 'node:http';
import app from './app';
import { env } from './config/env';

const server = createServer(app);

server.listen(env.PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`ترم‌یار API روی پورت ${env.PORT} در حالت ${env.NODE_ENV} اجرا شد`);
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    server.close(() => process.exit(0));
  });
}
