import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-calendar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>تقویم تحصیلی</h1>
    <div class="card empty-state">تقویم جلالی مهلت‌ها و امتحانات — به‌زودی در فاز بعد تکمیل می‌شود.</div>
  `,
})
export class CalendarPage {}
