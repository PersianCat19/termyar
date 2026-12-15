import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-courses',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>درس‌ها</h1>
    <div class="card empty-state">مدیریت درس‌های ترم — به‌زودی در فاز بعد تکمیل می‌شود.</div>
  `,
})
export class CoursesPage {}
