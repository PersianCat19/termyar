import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>داشبورد</h1>
    <div class="card empty-state">خلاصه وضعیت ترم شما — به‌زودی در فاز بعد تکمیل می‌شود.</div>
  `,
})
export class DashboardPage {}
