import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { ReportsService } from '../../core/planner.service';
import { ReportOverview, TaskStatus, taskStatusLabels } from '../../core/api.models';

@Component({
  selector: 'app-reports',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1>گزارش‌ها</h1>

    @if (loading()) {
      <p class="muted">در حال بارگذاری…</p>
    } @else if (!overview()) {
      <div class="card empty-state">برای مشاهده گزارش، اول از صفحه درس‌ها یک ترم و درس بسازید.</div>
    } @else {
      <p class="term-title">ترم: {{ overview()!.term.title }}</p>

      <div class="stats">
        @for (status of statuses; track status) {
          <div class="card stat">
            <span class="stat-value">{{ overview()!.tasksByStatus[status] ?? 0 }}</span>
            <span class="stat-label">{{ taskStatusLabels[status] }}</span>
          </div>
        }
        <div class="card stat">
          <span class="stat-value">{{ overview()!.weeklyStudyMinutes }}</span>
          <span class="stat-label">دقیقه مطالعه این هفته</span>
        </div>
      </div>

      <h2>پیشرفت درس‌ها</h2>
      @if (overview()!.courses.length === 0) {
        <p class="muted">درسی در این ترم ثبت نشده است.</p>
      } @else {
        <div class="card course-report">
          @for (course of overview()!.courses; track course.id) {
            <div class="course-row">
              <div class="course-info">
                <span class="course-dot" [style.background]="course.color"></span>
                <strong>{{ course.name }}</strong>
                <span class="muted">{{ course.totalTasks }} تکلیف</span>
              </div>
              <div class="progress">
                <div class="progress-bar" [style.width.%]="course.progressPct" [style.background]="course.color"></div>
              </div>
              <span class="pct">{{ course.progressPct }}٪</span>
              <span class="muted study-min">{{ course.weeklyStudyMinutes }} دقیقه مطالعه این هفته</span>
            </div>
          }
        </div>
      }
    }
  `,
  styles: `
    h1 { font-size: var(--font-size-xl); margin-bottom: var(--space-4); }
    h2 { font-size: var(--font-size-lg); margin: var(--space-5) 0 var(--space-3); }
    .term-title { color: var(--text-secondary); font-size: var(--font-size-sm); margin-top: calc(-1 * var(--space-3)); }
    .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(130px, 1fr)); gap: var(--space-3); margin-bottom: var(--space-4); }
    .stat { display: flex; flex-direction: column; align-items: center; gap: var(--space-1); padding: var(--space-4); }
    .stat-value { font-size: var(--font-size-2xl); font-weight: 700; color: var(--color-primary); }
    .stat-label { font-size: var(--font-size-xs); color: var(--text-faint); }
    .course-report { display: flex; flex-direction: column; gap: var(--space-4); }
    .course-row { display: grid; grid-template-columns: 1fr minmax(120px, 2fr) 48px auto; gap: var(--space-3); align-items: center; }
    .course-info { display: flex; align-items: center; gap: var(--space-2); flex-wrap: wrap; }
    .course-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
    .progress { height: 8px; background: var(--bg-surface-muted); border-radius: 999px; overflow: hidden; }
    .progress-bar { height: 100%; transition: width var(--transition); }
    .pct { font-size: var(--font-size-sm); font-weight: 600; color: var(--text-secondary); }
    .muted { color: var(--text-faint); font-size: var(--font-size-xs); }
    .study-min { white-space: nowrap; }
    @media (max-width: 640px) {
      .course-row { grid-template-columns: 1fr; }
    }
  `,
})
export class ReportsPage implements OnInit {
  private readonly reportsService = inject(ReportsService);

  readonly overview = signal<ReportOverview | null>(null);
  readonly loading = signal(true);

  readonly statuses: TaskStatus[] = ['todo', 'doing', 'done', 'late'];
  readonly taskStatusLabels = taskStatusLabels;

  ngOnInit(): void {
    this.reportsService.overview().subscribe({
      next: (data) => {
        this.overview.set(data);
        this.loading.set(false);
      },
      error: () => {
        this.overview.set(null);
        this.loading.set(false);
      },
    });
  }
}
