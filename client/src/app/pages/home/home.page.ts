import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthStore } from '../../core/auth.store';

interface Feature {
  icon: string;
  title: string;
  desc: string;
}

@Component({
  selector: 'app-home',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <div class="landing">
      <div class="glow glow-1" aria-hidden="true"></div>
      <div class="glow glow-2" aria-hidden="true"></div>

      <header class="nav">
        <div class="brand">
          <span class="brand-mark">ترم</span>
          <span class="brand-name">ترم‌یار</span>
        </div>
        <nav class="nav-actions">
          @if (auth.isAuthenticated) {
            <a class="btn btn-primary" routerLink="/dashboard">داشبورد</a>
          } @else {
            <a class="btn btn-ghost" routerLink="/login">ورود</a>
            <a class="btn btn-primary" routerLink="/register">شروع رایگان</a>
          }
        </nav>
      </header>

      <section class="hero">
        <h1 class="hero-title">
          ترم‌ات را مثل یک <span class="gradient-text">دفترچه دیجیتال</span> مدیریت کن
        </h1>
        <p class="hero-sub">
          درس‌ها، تکالیف، امتحانات و برنامه مطالعه — همه در یک جا، به فارسی، با تقویم جلالی و یادآوری‌های هوشمند.
          رایگان و بدون محدودیت.
        </p>
        <div class="hero-cta">
          @if (auth.isAuthenticated) {
            <a class="btn btn-primary btn-lg" routerLink="/dashboard">رفتن به داشبورد</a>
          } @else {
            <a class="btn btn-primary btn-lg" routerLink="/register">ساخت حساب رایگان</a>
            <a class="btn btn-outline btn-lg" routerLink="/login">ورود به حساب</a>
          }
        </div>
      </section>

      <section class="features">
        @for (feature of features; track feature.title) {
          <article class="card feature">
            <span class="feature-icon" aria-hidden="true">{{ feature.icon }}</span>
            <h2>{{ feature.title }}</h2>
            <p>{{ feature.desc }}</p>
          </article>
        }
      </section>

      <footer class="footer">ساخته‌شده با ❤ برای دانشجویان ایرانی — ترم‌یار</footer>
    </div>
  `,
  styles: `
    .landing {
      min-height: 100vh;
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }
    .glow {
      position: fixed;
      border-radius: 50%;
      filter: blur(90px);
      opacity: 0.35;
      pointer-events: none;
      z-index: 0;
      animation: drift 14s ease-in-out infinite alternate;
    }
    .glow-1 {
      width: 480px; height: 480px;
      background: radial-gradient(circle, var(--color-primary), transparent 70%);
      top: -140px; inset-inline-start: -120px;
    }
    .glow-2 {
      width: 420px; height: 420px;
      background: radial-gradient(circle, var(--color-accent), transparent 70%);
      bottom: -120px; inset-inline-end: -100px;
      animation-delay: -7s;
    }
    .nav {
      position: relative;
      z-index: 1;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: var(--space-4) var(--space-6);
      animation: fade-up 600ms ease both;
    }
    .brand { display: flex; align-items: center; gap: var(--space-2); }
    .brand-mark {
      background: var(--color-primary);
      color: var(--text-on-primary);
      border-radius: var(--radius-sm);
      padding: var(--space-1) var(--space-2);
      font-weight: 700;
      font-size: var(--font-size-sm);
    }
    .brand-name { font-weight: 700; font-size: var(--font-size-lg); }
    .nav-actions { display: flex; gap: var(--space-2); }
    .hero {
      position: relative;
      z-index: 1;
      text-align: center;
      max-width: 760px;
      margin: 0 auto;
      padding: var(--space-8, 64px) var(--space-4) var(--space-6);
      animation: fade-up 700ms ease 100ms both;
    }
    .hero-title {
      font-size: clamp(1.8rem, 4.5vw, 3rem);
      line-height: 1.5;
      margin: 0 0 var(--space-4);
    }
    .gradient-text {
      background: linear-gradient(120deg, var(--color-primary), var(--color-accent), var(--color-info), var(--color-primary));
      background-size: 300% 300%;
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
      animation: gradient-shift 6s ease infinite;
    }
    .hero-sub {
      color: var(--text-secondary);
      font-size: var(--font-size-lg);
      line-height: 1.9;
      margin: 0 0 var(--space-6);
    }
    .hero-cta {
      display: flex;
      gap: var(--space-3);
      justify-content: center;
      flex-wrap: wrap;
    }
    .btn-lg { padding: var(--space-3) var(--space-6); font-size: var(--font-size-md); }
    .btn-primary {
      background: linear-gradient(120deg, var(--color-primary), var(--color-primary-hover));
      background-size: 200% 200%;
      transition: background-position var(--transition), transform var(--transition), box-shadow var(--transition);

      &:hover { transform: translateY(-2px); box-shadow: var(--shadow-md); background-position: 100% 0; }
    }
    .features {
      position: relative;
      z-index: 1;
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
      gap: var(--space-4);
      max-width: 1100px;
      width: 100%;
      margin: 0 auto;
      padding: var(--space-6) var(--space-4);
      animation: fade-up 700ms ease 250ms both;
    }
    .feature {
      transition: transform var(--transition), box-shadow var(--transition), border-color var(--transition);

      &:hover { transform: translateY(-4px); box-shadow: var(--shadow-md); border-color: var(--color-primary); }
      h2 { font-size: var(--font-size-md); margin: var(--space-2) 0 var(--space-1); }
      p { margin: 0; font-size: var(--font-size-sm); color: var(--text-secondary); line-height: 1.8; }
    }
    .feature-icon {
      display: inline-flex;
      width: 42px; height: 42px;
      align-items: center;
      justify-content: center;
      border-radius: var(--radius-md);
      background: var(--color-primary-soft);
      color: var(--color-primary);
      font-size: 20px;
    }
    .footer {
      position: relative;
      z-index: 1;
      text-align: center;
      color: var(--text-faint);
      font-size: var(--font-size-sm);
      padding: var(--space-5);
      margin-top: auto;
      animation: fade-up 700ms ease 400ms both;
    }
  `,
})
export class HomePage {
  readonly auth = inject(AuthStore);

  readonly features: Feature[] = [
    { icon: '✓', title: 'مدیریت تکالیف', desc: 'مهلت‌ها، اولویت‌ها و زیرکارها؛ با تشخیص خودکار دیرکرد و وضعیت انجام.' },
    { icon: '▤', title: 'درس‌های هر ترم', desc: 'درس‌ها با رنگ اختصاصی، استاد و واحد؛ همراه با آمار پیشرفت هر درس.' },
    { icon: '✎', title: 'چک‌لیست امتحانات', desc: 'برای هر امتحان چک‌لیست آمادگی بسازید و روند آماده‌شدن را ببینید.' },
    { icon: '▦', title: 'تقویم جلالی', desc: 'مهلت‌ها و امتحانات روی تقویم شمسی؛ ماه به ماه و به‌زبان فارسی.' },
    { icon: '◔', title: 'برنامه مطالعه', desc: 'جلسات مطالعه را برنامه‌ریزی کنید و دقیقه‌های واقعی مطالعه را ثبت کنید.' },
    { icon: '◫', title: 'گزارش پیشرفت', desc: 'آمار وضعیت تکالیف، دقیقه مطالعه هفتگی و درصد پیشرفت هر درس.' },
  ];
}
