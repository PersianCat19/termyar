import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthStore } from '../../core/auth.store';
import { AuthService } from '../../core/auth.service';
import { ToastsComponent } from '../../core/toasts.component';

interface NavItem {
  path: string;
  label: string;
  icon: string;
}

@Component({
  selector: 'app-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ToastsComponent],
  template: `
    <div class="shell">
      <aside class="sidebar">
        <div class="brand">
          <span class="brand-mark">ترم</span>
          <span class="brand-name">ترم‌یار</span>
        </div>
        <nav class="side-nav">
          @for (item of navItems; track item.path) {
            <a
              class="side-link"
              [routerLink]="item.path"
              routerLinkActive="active"
              [routerLinkActiveOptions]="{ exact: false }"
            >
              <span class="nav-icon" aria-hidden="true">{{ item.icon }}</span>
              {{ item.label }}
            </a>
          }
        </nav>
        <div class="side-footer">
          <span class="user-name">{{ auth.user()?.displayName }}</span>
          <button class="btn btn-ghost" type="button" (click)="logout()">خروج</button>
        </div>
      </aside>

      <main class="content">
        <router-outlet />
      </main>

      <app-toasts />

      <nav class="bottom-nav" aria-label="ناوبری اصلی">
        @for (item of mobileNavItems; track item.path) {
          <a class="bottom-link" [routerLink]="item.path" routerLinkActive="active">
            <span class="nav-icon" aria-hidden="true">{{ item.icon }}</span>
            <span class="bottom-label">{{ item.label }}</span>
          </a>
        }
      </nav>
    </div>
  `,
  styles: `
    .shell {
      display: grid;
      grid-template-columns: 240px 1fr;
      grid-template-areas: 'sidebar content';
      min-height: 100vh;
    }
    .sidebar {
      grid-area: sidebar;
      background: var(--bg-sidebar);
      border-inline-end: 1px solid var(--border);
      display: flex;
      flex-direction: column;
      padding: var(--space-5) var(--space-4);
      position: sticky;
      top: 0;
      height: 100vh;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      margin-bottom: var(--space-6);
    }
    .brand-mark {
      background: var(--color-primary);
      color: var(--text-on-primary);
      border-radius: var(--radius-sm);
      padding: var(--space-1) var(--space-2);
      font-weight: 700;
      font-size: var(--font-size-sm);
    }
    .brand-name { font-weight: 700; font-size: var(--font-size-lg); }
    .side-nav {
      display: flex;
      flex-direction: column;
      gap: var(--space-1);
      flex: 1;
    }
    .side-link {
      display: flex;
      align-items: center;
      gap: var(--space-3);
      padding: var(--space-2) var(--space-3);
      border-radius: var(--radius-sm);
      color: var(--text-secondary);
      font-size: var(--font-size-sm);
      transition: background var(--transition), color var(--transition);

      &:hover { background: var(--bg-surface-muted); color: var(--text-primary); }
      &.active {
        background: var(--color-primary-soft);
        color: var(--color-primary);
        font-weight: 600;
      }
    }
    .side-footer {
      border-top: 1px solid var(--border);
      padding-top: var(--space-3);
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: var(--space-2);
    }
    .user-name { font-size: var(--font-size-sm); color: var(--text-secondary); }
    .content {
      grid-area: content;
      padding: var(--space-5);
      max-width: 1100px;
      width: 100%;
      margin: 0 auto;
    }
    .bottom-nav { display: none; }

    @media (max-width: 768px) {
      .shell { grid-template-columns: 1fr; grid-template-areas: 'content'; }
      .sidebar { display: none; }
      .content { padding: var(--space-4) var(--space-3) calc(72px + var(--space-4)); }
      .bottom-nav {
        display: flex;
        position: fixed;
        bottom: 0;
        inset-inline: 0;
        background: var(--bg-surface);
        border-top: 1px solid var(--border);
        box-shadow: var(--shadow-sm);
        z-index: 10;
      }
      .bottom-link {
        flex: 1;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 2px;
        padding: var(--space-2) 0;
        color: var(--text-faint);
        font-size: var(--font-size-xs);

        &.active { color: var(--color-primary); }
      }
      .bottom-label { font-size: 0.65rem; }
    }
  `,
})
export class ShellPage {
  readonly auth = inject(AuthStore);
  private readonly authService = inject(AuthService);

  readonly navItems: NavItem[] = [
    { path: '/dashboard', label: 'داشبورد', icon: '◧' },
    { path: '/tasks', label: 'تکالیف', icon: '✓' },
    { path: '/courses', label: 'درس‌ها', icon: '▤' },
    { path: '/calendar', label: 'تقویم', icon: '▦' },
    { path: '/exams', label: 'امتحانات', icon: '✎' },
    { path: '/reports', label: 'گزارش‌ها', icon: '◫' },
    { path: '/settings', label: 'تنظیمات', icon: '⚙' },
  ];

  readonly mobileNavItems: NavItem[] = [
    { path: '/dashboard', label: 'داشبورد', icon: '◧' },
    { path: '/tasks', label: 'تکالیف', icon: '✓' },
    { path: '/courses', label: 'درس‌ها', icon: '▤' },
    { path: '/exams', label: 'امتحانات', icon: '✎' },
    { path: '/reports', label: 'گزارش', icon: '◫' },
  ];

  logout(): void {
    this.authService.logout();
  }
}
