import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-tasks',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>تکالیف</h1>
    <div class="card empty-state">مدیریت تکالیف — به‌زودی در فاز بعد تکمیل می‌شود.</div>
  `,
})
export class TasksPage {}
