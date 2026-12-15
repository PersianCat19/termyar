import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-register',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, RouterLink],
  template: `
    <main class="auth-page">
      <section class="auth-card card">
        <h1 class="auth-title">ساخت حساب ترم‌یار</h1>
        <p class="auth-subtitle">رایگان و بدون محدودیت</p>

        <form #f="ngForm" (ngSubmit)="submit(f.value)">
          <div class="field">
            <label for="displayName">نام نمایشی</label>
            <input id="displayName" name="displayName" type="text" required minlength="2" [(ngModel)]="displayName" />
          </div>
          <div class="field">
            <label for="email">ایمیل</label>
            <input id="email" name="email" type="email" required [(ngModel)]="email" />
          </div>
          <div class="field">
            <label for="password">رمز عبور (حداقل ۸ کاراکتر)</label>
            <input id="password" name="password" type="password" required minlength="8" [(ngModel)]="password" />
          </div>

          @if (error()) {
            <p class="auth-error">{{ error() }}</p>
          }

          <button class="btn btn-primary auth-submit" type="submit" [disabled]="f.invalid || busy()">
            {{ busy() ? 'در حال ساخت حساب…' : 'ثبت‌نام' }}
          </button>
        </form>

        <p class="auth-switch">
          حساب دارید؟ <a routerLink="/login">وارد شوید</a>
        </p>
      </section>
    </main>
  `,
  styles: `
    .auth-page {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: var(--space-4);
    }
    .auth-card {
      width: min(420px, 100%);
      padding: var(--space-6);
      position: relative;
      overflow: hidden;
      animation: fade-up 500ms ease both;

      &::before {
        content: '';
        position: absolute;
        top: 0; inset-inline: 0;
        height: 4px;
        background: linear-gradient(120deg, var(--color-primary), var(--color-accent), var(--color-info), var(--color-primary));
        background-size: 300% 300%;
        animation: gradient-shift 6s ease infinite;
      }
    }
    .auth-title { font-size: var(--font-size-xl); }
    .auth-subtitle { color: var(--text-secondary); font-size: var(--font-size-sm); margin-bottom: var(--space-5); }
    .auth-error {
      background: var(--color-danger-soft);
      color: var(--color-danger);
      border-radius: var(--radius-sm);
      padding: var(--space-2) var(--space-3);
      font-size: var(--font-size-sm);
    }
    .auth-submit { width: 100%; justify-content: center; }
    .auth-switch { margin-top: var(--space-4); font-size: var(--font-size-sm); color: var(--text-secondary); text-align: center; }
  `,
})
export class RegisterPage {
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  displayName = '';
  email = '';
  password = '';
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);

  submit(value: { displayName?: string; email?: string; password?: string }): void {
    if (!value.email || !value.password || !value.displayName) return;
    this.busy.set(true);
    this.error.set(null);
    this.authService.register(value.email, value.password, value.displayName).subscribe({
      next: () => void this.router.navigate(['/dashboard']),
      error: (err: { error?: { message?: string } }) => {
        this.error.set(err.error?.message ?? 'ثبت‌نام ناموفق بود');
        this.busy.set(false);
      },
    });
  }
}
