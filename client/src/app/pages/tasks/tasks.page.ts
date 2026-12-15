import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { finalize } from 'rxjs';
import { CoursesService } from '../../core/academic.service';
import { TasksService } from '../../core/planner.service';
import { ToastService } from '../../core/toast.service';
import { Course, Task, TaskPriority, TaskStatus, taskPriorityLabels, taskStatusLabels, taskTypeLabels } from '../../core/api.models';

@Component({
  selector: 'app-tasks',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, DatePipe],
  providers: [TasksService],
  template: `
    <header class="page-head">
      <h1>تکالیف</h1>
      <button class="btn btn-primary" type="button" (click)="showForm.set(!showForm())">
        {{ showForm() ? 'بستن فرم' : '+ تکلیف جدید' }}
      </button>
    </header>

    @if (showForm()) {
      <section class="card form-card">
        <h2>تکلیف جدید</h2>
        @if (courses().length === 0) {
          <p class="muted">هنوز درسی در ترم فعال ندارید. اول از صفحه «درس‌ها» یک ترم بسازید و فعالش کنید، بعد درس اضافه کنید.</p>
        } @else {
          <form #f="ngForm" (ngSubmit)="create(f)">
          <div class="form-grid">
            <div class="field">
              <label>درس</label>
              <select name="courseId" [(ngModel)]="form.courseId" required>
                <option value="" disabled>انتخاب درس…</option>
                @for (course of courses(); track course.id) {
                  <option [value]="course.id">{{ course.name }}</option>
                }
              </select>
            </div>
            <div class="field">
              <label>عنوان</label>
              <input name="title" type="text" required minlength="2" [(ngModel)]="form.title" />
            </div>
            <div class="field">
              <label>نوع</label>
              <select name="type" [(ngModel)]="form.type">
                @for (pair of typeOptions; track pair.value) {
                  <option [value]="pair.value">{{ pair.label }}</option>
                }
              </select>
            </div>
            <div class="field">
              <label>اولویت</label>
              <select name="priority" [(ngModel)]="form.priority">
                @for (pair of priorityOptions; track pair.value) {
                  <option [value]="pair.value">{{ pair.label }}</option>
                }
              </select>
            </div>
            <div class="field">
              <label>مهلت</label>
              <input name="dueDate" type="datetime-local" [(ngModel)]="form.dueDate" />
            </div>
          </div>
          @if (error()) {
            <p class="error">{{ error() }}</p>
          }
          <button class="btn btn-primary" type="submit" [disabled]="f.invalid || busy()">افزودن</button>
          </form>
        }
      </section>
    }

    <div class="filters">
      @for (pair of statusOptions; track pair.value) {
        <button class="chip" type="button" [class.active]="filter() === pair.value" (click)="setFilter(pair.value)">
          {{ pair.label }}
        </button>
      }
    </div>

    @if (loading()) {
      <p class="muted">در حال بارگذاری…</p>
    } @else if (tasks().length === 0) {
      <div class="card empty-state">تکلیفی یافت نشد. اولین تکلیف خود را بسازید!</div>
    } @else {
      <ul class="task-list">
        @for (task of tasks(); track task.id) {
          <li class="card task-card" [class.overdue]="task.isOverdue">
            <div class="task-main">
              <input
                class="done-check"
                type="checkbox"
                [checked]="task.status === 'done'"
                (change)="setStatus(task, $any($event.target).checked ? 'done' : 'todo')"
                [title]="task.status === 'done' ? 'بازگرداندن به حالت انجام نشده' : 'علامت‌زدن به‌عنوان انجام‌شده'"
              />
              <div class="task-body">
                <span class="course-dot" [style.background]="task.course?.color"></span>
                <strong class="task-title" [class.done]="task.status === 'done'">{{ task.title }}</strong>
                <span [class]="'badge ' + badgeClass(task.status)">{{ statusLabel(task.status) }}</span>
                <span class="badge badge-accent">{{ priorityLabel(task.priority) }}</span>
                @if (task.dueDate) {
                  <span class="due" [class.overdue-text]="task.isOverdue">مهلت: {{ task.dueDate | date: 'MM/dd HH:mm' }}</span>
                }
              </div>
              <button class="btn btn-ghost" type="button" (click)="remove(task)">حذف</button>
            </div>
            @if (task.subtasks.length > 0) {
              <ul class="subtasks">
                @for (sub of task.subtasks; track sub.id) {
                  <li>
                    <label>
                      <input
                        type="checkbox"
                        [checked]="sub.isDone"
                        (change)="toggleSub(task, sub.id, $any($event.target).checked)"
                      />
                      <span [class.done]="sub.isDone">{{ sub.title }}</span>
                    </label>
                  </li>
                }
              </ul>
            }
          </li>
        }
      </ul>
    }
  `,
  styles: `
    .page-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-4); }
    h1 { font-size: var(--font-size-xl); margin: 0; }
    .form-card { margin-bottom: var(--space-4); }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: var(--space-3); }
    .error { color: var(--color-danger); font-size: var(--font-size-sm); }
    .filters { display: flex; gap: var(--space-2); margin-bottom: var(--space-4); flex-wrap: wrap; }
    .chip {
      border: 1px solid var(--border-strong);
      background: var(--bg-surface);
      color: var(--text-secondary);
      border-radius: 999px;
      padding: 4px var(--space-3);
      font-size: var(--font-size-sm);

      &.active { background: var(--color-primary); color: var(--text-on-primary); border-color: var(--color-primary); }
    }
    .task-list { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: var(--space-3); }
    .task-card.overdue { border-inline-start: 3px solid var(--color-danger); }
    .task-main { display: flex; align-items: center; gap: var(--space-3); }
    .task-body { display: flex; align-items: center; gap: var(--space-2); flex: 1; flex-wrap: wrap; }
    .done-check { width: 18px; height: 18px; accent-color: var(--color-primary); }
    .task-title.done { text-decoration: line-through; color: var(--text-faint); }
    .course-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
    .due { font-size: var(--font-size-xs); color: var(--text-faint); }
    .overdue-text { color: var(--color-danger); font-weight: 600; }
    .subtasks { list-style: none; margin: var(--space-3) 0 0; padding: 0; font-size: var(--font-size-sm); color: var(--text-secondary); display: flex; flex-direction: column; gap: var(--space-1); }
    .subtasks .done { text-decoration: line-through; color: var(--text-faint); }
    .muted { color: var(--text-faint); }
  `,
})
export class TasksPage implements OnInit {
  private readonly tasksService = inject(TasksService);
  private readonly coursesService = inject(CoursesService);
  private readonly toast = inject(ToastService);

  readonly tasks = signal<Task[]>([]);
  readonly courses = signal<Course[]>([]);
  readonly loading = signal(true);
  readonly busy = signal(false);
  readonly showForm = signal(false);
  readonly error = signal<string | null>(null);
  readonly filter = signal<TaskStatus | 'all'>('all');

  readonly form = { courseId: '', title: '', type: 'assignment', priority: 'medium' as TaskPriority, dueDate: '' };

  readonly statusOptions = [
    { value: 'all' as const, label: 'همه' },
    ...(['todo', 'doing', 'done', 'late'] as const).map((s) => ({ value: s, label: taskStatusLabels[s] })),
  ];
  readonly priorityOptions = (['low', 'medium', 'high'] as const).map((p) => ({ value: p, label: taskPriorityLabels[p] }));
  readonly typeOptions = Object.entries(taskTypeLabels).map(([value, label]) => ({ value, label }));

  ngOnInit(): void {
    void this.reload();
    this.coursesService.listActive().subscribe({
      next: ({ courses }) => this.courses.set(courses),
      error: () => this.courses.set([]),
    });
  }

  setFilter(value: TaskStatus | 'all'): void {
    this.filter.set(value);
    void this.reload();
  }

  reload(): Promise<void> {
    this.loading.set(true);
    const f = this.filter();
    return new Promise((resolve) => {
      this.tasksService
        .list(f === 'all' ? {} : { status: f })
        .subscribe({
          next: ({ tasks }) => {
            this.tasks.set(tasks);
            this.loading.set(false);
            resolve();
          },
          error: () => {
            this.loading.set(false);
            resolve();
          },
        });
    });
  }

  create(f: NgForm): void {
    if (!this.form.courseId || !this.form.title) return;
    this.busy.set(true);
    this.error.set(null);
    this.tasksService
      .create(this.form.courseId, {
        title: this.form.title,
        type: this.form.type,
        priority: this.form.priority,
        dueDate: this.form.dueDate || undefined,
      })
      .pipe(finalize(() => this.busy.set(false)))
      .subscribe({
        next: () => {
          this.toast.success('تکلیف اضافه شد');
          f.resetForm({ courseId: this.form.courseId, type: this.form.type, priority: this.form.priority, title: '', dueDate: '' });
          void this.reload();
        },
        error: (err: { error?: { message?: string } }) => {
          const msg = err.error?.message ?? 'افزودن تکلیف ناموفق بود';
          this.error.set(msg);
          this.toast.error(msg);
        },
      });
  }

  setStatus(task: Task, status: TaskStatus): void {
    this.tasksService.update(task.id, { status }).subscribe(() => void this.reload());
  }

  toggleSub(task: Task, subtaskId: string, isDone: boolean): void {
    this.tasksService.toggleSubtask(subtaskId, isDone).subscribe(() => void this.reload());
  }

  remove(task: Task): void {
    if (!confirm(`تکلیف «${task.title}» حذف شود؟`)) return;
    this.tasksService.remove(task.id).subscribe({
      next: () => {
        this.toast.info('تکلیف حذف شد');
        void this.reload();
      },
      error: () => this.toast.error('حذف تکلیف ناموفق بود'),
    });
  }

  statusLabel(status: TaskStatus): string {
    return taskStatusLabels[status];
  }

  priorityLabel(priority: TaskPriority): string {
    return taskPriorityLabels[priority];
  }

  badgeClass(status: TaskStatus): string {
    switch (status) {
      case 'done': return 'badge-success';
      case 'doing': return 'badge-info';
      case 'late': return 'badge-danger';
      default: return 'badge-primary';
    }
  }
}
