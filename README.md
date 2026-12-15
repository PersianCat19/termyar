# ترم‌یار — سامانه مدیریت امور دانشجویی

مدیریت درس‌ها، تکالیف، پروژه‌ها، امتحانات، تقویم جلالی، برنامه مطالعه و پیشرفت تحصیلی — برای دانشجویان ایرانی، به فارسی و RTL.

## معماری

مونولیت ماژولارِ لایه‌ای:

- **client/** — Angular (Standalone + Signals)، فارسی RTL، تقویم جلالی
- **server/** — Express 5 + TypeScript، ماژول‌های دامنه‌ای با لایه‌های Controller/Service/Repository، Prisma، PostgreSQL

## اجرای محلی (بدون Docker)

```bash
# سرور (پورت 8081)
cd server && npm install && npm run dev

# کلاینت (پورت 4200، پراکسی به 8081)
cd client && npm install && npm start
```

سِکرت‌ها فقط در `server/.env` (خارج از گیت) نگهداری می‌شوند؛ الگو در `server/.env.example`.
