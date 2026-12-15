import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { NotificationsService, ReportsService, TasksService } from '../../core/planner.service';
import { AuthStore } from '../../core/auth.store';
import { AppNotification, ReportOverview, Task, taskStatusLabels } from '../../core/api.models';

@Component({
  selector: 'app-dashboard',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DatePipe, RouterLink],
  template: `
    <h1>سلام، {{ auth.user()?.displayName }} 👋</h1>
    <p class="subtitle">خلاصه وضعیت امروز و هفته شما</p>

    <div class="stats">
      <div class="card stat">
        <span class="stat-value">{{ overview()?.tasksByStatus?.todo ?? '—' }}</span>
        <span class="stat-label">{{ statusLabel('todo') }}</span>
      </div>
      <div class="card stat">
        <span class="stat-value">{{ overview()?.tasksByStatus?.doing ?? '—' }}</span>
        <span class="stat-label">{{ statusLabel('doing') }}</span>
      </div>
      <div class="card stat">
        <span class="stat-value">{{ todayTasks().length }}</span>
        <span class="stat-label">مهلت امروز</span>
      </div>
      <div class="card stat">
        <span class="stat-value">{{ overview()?.weeklyStudyMinutes ?? '—' }}</span>
        <span class="stat-label">دقیقه مطالعه این هفته</span>
      </div>
    </div>

    <div class="panels">
      <section class="card panel">
        <div class="panel-head">
          <h2>تکالیف امروز</h2>
          <a routerLink="/tasks">همه تکالیف ←</a>
        </div>
        @if (todayTasks().length === 0) {
          <p class="muted">امروز مهلتی ندارید. عالی!</p>
        } @else {
          <ul class="mini-list">
            @for (task of todayTasks(); track task.id) {
              <li>
                <span class="course-dot" [style.background]="task.course?.color"></span>
                <span [class.done]="task.status === 'done'">{{ task.title }}</span>
                <span class="muted">{{ task.dueDate | date: 'HH:mm' }}</span>
              </li>
            }
          </ul>
        }
      </section>

      <section class="card panel">
        <div class="panel-head">
          <h2>یادآوری‌ها</h2>
          <button class="btn btn-ghost" type="button" (click)="scan()">بررسی مجدد</button>
        </div>
        @if (notifications().length === 0) {
          <p class="muted">یادآور جدیدی ندارید.</p>
        } @else {
          <ul class="mini-list">
            @for (notif of notifications(); track notif.id) {
              <li class="notif" [class.unread]="!notif.isRead">
                <span>{{ notifTitle(notif) }}</span>
                <button class="btn btn-ghost" type="button" (click)="markRead(notif)">✓</button>
              </li>
            }
          </ul>
        }
      </section>

      <section class="card panel">
        <div class="panel-head">
          <h2>امتحانات نزدیک</h2>
          <a routerLink="/exams">همه ←</a>
        </div>
        @if (upcomingExams().length === 0) {
          <p class="muted">امتحانی در ۳۰ روز آینده ندارید.</p>
        } @else {
          <ul class="mini-list">
            @for (exam of upcomingExams(); track exam.id) {
              <li>
                <span>{{ exam.title }}</span>
                <span class="muted">{{ exam.examDate | date: 'yyyy/MM/dd' }}</span>
              </li>
            }
          </ul>
        }
      </section>
    </div>
  `,
  styles: `
    h1 { font-size: var(--font-size-xl); margin: 0 0 var(--space-1); }
    .subtitle { color: var(--text-secondary); font-size: var(--font-size-sm); margin: 0 0 var(--space-5); }
    .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: var(--space-3); margin-bottom: var(--space-5); }
    .stat { display: flex; flex-direction: column; align-items: center; gap: var(--space-1); padding: var(--space-4); }
    .stat-value { font-size: var(--font-size-2xl); font-weight: 700; color: var(--color-primary); }
    .stat-label { font-size: var(--font-size-xs); color: var(--text-faint); }
    .panels { display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: var(--space-4); }
    .panel-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-3); }
    .panel-head h2 { font-size: var(--font-size-md); margin: 0; }
    .panel-head a { font-size: var(--font-size-sm); }
    .mini-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--space-2); font-size: var(--font-size-sm); }
    .mini-list li { display: flex; align-items: center; gap: var(--space-2); }
    .mini-list .done { text-decoration: line-through; color: var(--text-faint); }
    .course-dot { width: 8px; height: 8px; border-radius: 50%; flex-shrink: 0; }
    .notif.unread { font-weight: 600; }
    .muted { color: var(--text-faint); font-size: var(--font-size-sm); }
  `,
})
export class DashboardPage implements OnInit {
  readonly auth = inject(AuthStore);
  private readonly reportsService = inject(ReportsService);
  private readonly tasksService = inject(TasksService);
  private readonly notificationsService = inject(NotificationsService);

  readonly overview = signal<ReportOverview | null>(null);
  readonly todayTasks = signal<Task[]>([]);
  readonly notifications = signal<AppNotification[]>([]);

  ngOnInit(): void {
    this.reportsService.overview().subscribe({
      next: (data) => {
        this.overview.set(data);
        this.upcomingExams.set(data.courses.flatMap((c) => c.upcomingExams).slice(0, 5));
      },
      error: () => this.overview.set(null),
    });
    this.tasksService.today().subscribe({
      next: ({ tasks }) => this.todayTasks.set(tasks),
      error: () => this.todayTasks.set([]),
    });
    this.refreshNotifications();
  }

  readonly upcomingExams = signal<{ id: string; title: string; examDate: string }[]>([]);

  refreshNotifications(): void {
    this.notificationsService.scan().subscribe(() => {
      this.notificationsService.list().subscribe({
        next: (notifications) => this.notifications.set(notifications.filter((n) => !n.isRead).slice(0, 6)),
        error: () => this.notifications.set([]),
      });
    });
  }

  scan(): void {
    this.refreshNotifications();
  }

  markRead(notif: AppNotification): void {
    this.notificationsService.markRead(notif.id).subscribe(() => this.refreshNotifications());
  }

  notifTitle(notif: AppNotification): string {
    try {
      const parsed = JSON.parse(notif.payload ?? '{}') as { title?: string };
      return parsed.title ?? 'یادآوری';
    } catch {
      return 'یادآوری';
    }
  }

  statusLabel(status: keyof typeof taskStatusLabels): string {
    return taskStatusLabels[status];
  }
}
