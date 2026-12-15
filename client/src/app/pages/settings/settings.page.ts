import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AuthStore } from '../../core/auth.store';
import { AuthService } from '../../core/auth.service';
import { ThemeService, ThemeChoice } from '../../core/theme.service';

@Component({
  selector: 'app-settings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>تنظیمات</h1>

    <section class="card section">
      <h2>ظاهر</h2>
      <div class="theme-options">
        @for (option of themeOptions; track option.value) {
          <button
            class="theme-btn"
            type="button"
            [class.active]="themeService.theme() === option.value"
            (click)="themeService.set(option.value)"
          >
            {{ option.label }}
          </button>
        }
      </div>
    </section>

    <section class="card section">
      <h2>حساب کاربری</h2>
      <dl class="account">
        <div><dt>نام نمایشی</dt><dd>{{ auth.user()?.displayName }}</dd></div>
        <div><dt>ایمیل</dt><dd dir="ltr">{{ auth.user()?.email }}</dd></div>
        <div><dt>نقش</dt><dd>دانشجو</dd></div>
      </dl>
      <button class="btn btn-ghost danger" type="button" (click)="logout()">خروج از حساب</button>
    </section>
  `,
  styles: `
    h1 { font-size: var(--font-size-xl); margin-bottom: var(--space-4); }
    .section { margin-bottom: var(--space-4); }
    h2 { font-size: var(--font-size-md); margin-bottom: var(--space-3); }
    .theme-options { display: flex; gap: var(--space-2); }
    .theme-btn {
      padding: var(--space-2) var(--space-4);
      border-radius: var(--radius-sm);
      border: 1px solid var(--border-strong);
      background: var(--bg-surface);
      color: var(--text-secondary);
      font-family: inherit;
      font-size: var(--font-size-sm);

      &.active { border-color: var(--color-primary); color: var(--color-primary); background: var(--color-primary-soft); font-weight: 600; }
    }
    .account { margin: 0 0 var(--space-4); display: flex; flex-direction: column; gap: var(--space-2); font-size: var(--font-size-sm); }
    .account div { display: flex; gap: var(--space-3); }
    .account dt { color: var(--text-faint); min-width: 90px; }
    .account dd { margin: 0; }
    .btn-ghost.danger:hover { background: var(--color-danger-soft); color: var(--color-danger); }
  `,
})
export class SettingsPage {
  readonly auth = inject(AuthStore);
  readonly themeService = inject(ThemeService);
  private readonly authService = inject(AuthService);

  readonly themeOptions: { value: ThemeChoice; label: string }[] = [
    { value: 'light', label: 'روشن' },
    { value: 'dark', label: 'تیره' },
    { value: 'system', label: 'هماهنگ با سیستم' },
  ];

  logout(): void {
    this.authService.logout();
  }
}
