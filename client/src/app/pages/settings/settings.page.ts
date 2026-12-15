import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'app-settings',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>تنظیمات</h1>
    <div class="card empty-state">تنظیمات حساب و ظاهر — به‌زودی در فاز بعد تکمیل می‌شود.</div>
  `,
})
export class SettingsPage {}
