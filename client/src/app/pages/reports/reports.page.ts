import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-reports',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>گزارش‌ها</h1>
    <div class="card empty-state">گزارش پیشرفت و مطالعه — به‌زودی در فاز بعد تکمیل می‌شود.</div>
  `,
})
export class ReportsPage {}
