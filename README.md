# ترم‌یار — سامانه مدیریت امور دانشجویی

مدیریت درس‌ها، تکالیف، پروژه‌ها، امتحانات، تقویم جلالی، برنامه مطالعه و پیشرفت تحصیلی — برای دانشجویان ایرانی، به فارسی و RTL.

## قابلیت‌های فعلی (MVP)

- **احراز هویت**: ایمیل + رمز، JWT کوتاه‌عمر + refresh token چرخشی با تشخیص استفاده مجدد (ا xhttp cookie)
- **ترم‌ها**: ساخت چند ترم و فعال‌سازی یکی به‌عنوان ترم جاری
- **درس‌ها**: رنگ اختصاصی، استاد، واحد؛ آمار پیشرفت هر درس
- **تکالیف**: نوع، اولویت، وضعیت (todo/doing/done/late)، مهلت، زیرکارها، تشخیص دیرکرد
- **امتحانات**: چک‌لیست آمادگی با نوار پیشرفت
- **جلسات مطالعه**: برنامه‌ریزی و ثبت زمان واقعی
- **یادآوری‌ها**: اسکن مهلت‌های ۷۲ ساعت آینده با ضدتکرار
- **گزارش‌ها**: آمار وضعیت تکالیف، دقیقه مطالعه هفتگی، پیشرفت هر درس
- **تقویم جلالی**: شبکه ماهانه با نشان‌گذاری مهلت‌ها و امتحانات
- **تم روشن/تیره/سیستمی** با ذخیره در localStorage

## معماری

مونولیت ماژولارِ لایه‌ای:

- **client/** — Angular 21 (Standalone + Signals)، فارسی RTL، فونت وزیرمتن، jalaali-js
- **server/** — Express 5 + TypeScript، ماژول‌های دامنه‌ای (auth/terms/courses/tasks/exams/study/notifications/reports) با لایه‌های Controller/Service، Prisma 6، PostgreSQL
- احراز مالکیت در همه عملیات‌ها (assert*Owned) — هیچ کاربری به داده کاربر دیگر دسترسی ندارد
- اعتبارسنجی ورودی با Zod، Helmet، CORS محدود، rate limiting

## اجرای محلی (بدون Docker)

پیش‌نیاز: Node.js 24+ و PostgreSQL در دسترس روی `localhost:5432`.

```bash
# سرور (پورت 8081)
cd server
cp .env.example .env        # مقادیر واقعی (DATABASE_URL، سکرت‌های JWT) را در .env بگذارید — هرگز در کد
npm install
npx prisma migrate deploy   # یا migrate dev برای توسعه
npm run dev                 # tsx watch

# کلاینت (پورت 4200، پراکسی /api به 8081)
cd client
npm install
npm start
```

آدرس برنامه: `http://localhost:4200` — API: `http://localhost:8081/api/health`

## تست‌ها

```bash
cd server && npm test       # ۷ تست e2e احراز هویت (Vitest + supertest)
cd server && bash scripts/phase3-smoke.sh   # چرخه کامل API با curl (سرور باید روشن باشد)
cd client && npm test       # تست‌های واحد Angular (Vitest)
cd client && npm run build  # بیلد تولیدی
```

## ساختار پوشه‌ها

```
server/src/
  app.ts                 # میدل‌ورها + سوار کردن روت‌ها
  config/env.ts          # اعتبارسنجی متغیرهای محیطی با Zod
  common/                # asyncHandler + assertهای مالکیت
  db/prisma.ts
  middlewares/           # requireAuth، errorHandler
  modules/<domain>/      # service + router (+ schemas)
client/src/app/
  core/                  # auth store/service/guard/interceptor، theme، سرویس‌های API
  pages/                 # shell، auth، dashboard، tasks، courses، exams، calendar، reports، settings
```

## استقرار روی VPS (نکات)

- بیلد: `server: npm run build` → اجرای `dist/server.js` با **PM2**؛ `client: npm run build` → خروجی در `client/dist/client/browser` را با **Nginx** سرو کنید
- Nginx: سرو استاتیک کلاینت + `location /api/` به `proxy_pass http://127.0.0.1:8081` (هدرهای `X-Forwarded-For` لازم است چون trust proxy=1)
- کوکی refresh با `secure` در production ارسال می‌شود — HTTPS اجباری (مثلاً Let's Encrypt)
- سکرت‌ها فقط از طریق `.env` روی سرور؛ در گیت یا CI هرگز
- بکاپ‌گیری دوره‌ای PostgreSQL (`pg_dump` + cron)
