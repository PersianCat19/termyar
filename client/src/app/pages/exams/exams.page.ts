import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-exams',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>امتحانات</h1>
    <div class="card empty-state">مدیریت امتحانات و آمادگی — به‌زودی در فاز بعد تکمیل می‌شود.</div>
  `,
})
export class ExamsPage {}
