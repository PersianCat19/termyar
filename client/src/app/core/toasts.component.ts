import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from './toast.service';

@Component({
  selector: 'app-toasts',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="toast-region" aria-live="polite">
      @for (toast of toastService.toasts(); track toast.id) {
        <div class="toast" [class]="'toast-' + toast.type" (click)="toastService.dismiss(toast.id)">
          <span class="toast-icon" aria-hidden="true">
            {{ toast.type === 'success' ? '✓' : toast.type === 'error' ? '✕' : 'ℹ' }}
          </span>
          {{ toast.message }}
        </div>
      }
    </div>
  `,
  styles: `
    .toast-region {
      position: fixed;
      bottom: calc(16px + env(safe-area-inset-bottom, 0px));
      inset-inline-start: 50%;
      transform: translateX(-50%);
      display: flex;
      flex-direction: column;
      gap: var(--space-2);
      z-index: 1000;
      width: min(420px, calc(100vw - 32px));
    }
    .toast {
      display: flex;
      align-items: center;
      gap: var(--space-2);
      padding: var(--space-3) var(--space-4);
      border-radius: var(--radius-md);
      background: var(--bg-surface);
      border: 1px solid var(--border-strong);
      box-shadow: var(--shadow-md);
      font-size: var(--font-size-sm);
      cursor: pointer;
      animation: toast-in 260ms ease both;
    }
    .toast-success { border-inline-start: 4px solid var(--color-success); }
    .toast-error { border-inline-start: 4px solid var(--color-danger); }
    .toast-info { border-inline-start: 4px solid var(--color-info); }
    .toast-icon {
      width: 22px;
      height: 22px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      flex-shrink: 0;
      color: var(--text-on-primary);
      background: var(--text-faint);
    }
    .toast-success .toast-icon { background: var(--color-success); }
    .toast-error .toast-icon { background: var(--color-danger); }
    .toast-info .toast-icon { background: var(--color-info); }

    @keyframes toast-in {
      from { opacity: 0; transform: translateY(12px) scale(0.97); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
  `,
})
export class ToastsComponent {
  readonly toastService = inject(ToastService);
}
