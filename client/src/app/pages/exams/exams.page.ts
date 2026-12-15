import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule, NgForm } from '@angular/forms';
import { finalize } from 'rxjs';
import { ExamsService } from '../../core/planner.service';
import { CoursesService } from '../../core/academic.service';
import { ToastService } from '../../core/toast.service';
import { Course, Exam } from '../../core/api.models';

@Component({
  selector: 'app-exams',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, DatePipe],
  template: `
    <header class="page-head">
      <h1>امتحانات</h1>
      <button class="btn btn-primary" type="button" (click)="showForm.set(!showForm())">
        {{ showForm() ? 'بستن فرم' : '+ امتحان جدید' }}
      </button>
    </header>

    @if (showForm()) {
      <section class="card form-card">
        <h2>امتحان جدید</h2>
        @if (courses().length === 0) {
          <p class="muted">اول از صفحه درس‌ها یک درس بسازید.</p>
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
                <label>عنوان امتحان</label>
                <input name="title" type="text" required minlength="2" [(ngModel)]="form.title" />
              </div>
              <div class="field">
                <label>تاریخ امتحان</label>
                <input name="examDate" type="datetime-local" required [(ngModel)]="form.examDate" />
              </div>
            </div>
            @if (error()) { <p class="error">{{ error() }}</p> }
            <button class="btn btn-primary" type="submit" [disabled]="f.invalid || busy()">افزودن</button>
          </form>
        }
      </section>
    }

    @if (loading()) {
      <p class="muted">در حال بارگذاری…</p>
    } @else if (exams().length === 0) {
      <div class="card empty-state">هنوز امتحانی ثبت نشده است.</div>
    } @else {
      <div class="exam-list">
        @for (exam of exams(); track exam.id) {
          <article class="card exam-card">
            <div class="exam-head">
              <span class="course-dot" [style.background]="exam.course?.color"></span>
              <div class="exam-title">
                <strong>{{ exam.title }}</strong>
                <span class="course-name">{{ exam.course?.name }}</span>
              </div>
              <div class="exam-date">
                {{ exam.examDate | date: 'yyyy/MM/dd — HH:mm' }}
                @if (daysLeft(exam.examDate) >= 0 && daysLeft(exam.examDate) <= 7) {
                  <span class="badge badge-danger">{{ daysLeft(exam.examDate) === 0 ? 'امروز!' : daysLeft(exam.examDate) + ' روز مانده' }}</span>
                }
              </div>
              <button class="btn btn-ghost danger" type="button" (click)="remove(exam)">حذف</button>
            </div>

            <div class="readiness">
              <h3>چک‌لیست آمادگی</h3>
              <form class="add-item" #itemForm="ngForm" (ngSubmit)="addItem(exam, itemForm)">
                <input name="topic" type="text" placeholder="مبحث جدید…" required minlength="2" [(ngModel)]="topicDrafts[exam.id]" />
                <button class="btn btn-outline" type="submit" [disabled]="itemForm.invalid || busy()">افزودن</button>
              </form>
              @if (exam.items.length > 0) {
                <ul class="items">
                  @for (item of exam.items; track item.id) {
                    <li>
                      <label>
                        <input
                          type="checkbox"
                          [checked]="item.isDone"
                          (change)="toggleItem(exam, item.id, $any($event.target).checked)"
                        />
                        <span [class.done]="item.isDone">{{ item.topic }}</span>
                      </label>
                      <button class="btn btn-ghost item-remove" type="button" (click)="removeItem(exam, item.id)">×</button>
                    </li>
                  }
                </ul>
                <div class="progress">
                  <div class="progress-bar" [style.width.%]="readinessPct(exam)"></div>
                </div>
                <p class="progress-label">{{ readinessPct(exam) }}٪ آماده</p>
              } @else {
                <p class="muted">هنوز مبحثی اضافه نشده است.</p>
              }
            </div>
          </article>
        }
      </div>
    }
  `,
  styles: `
    .page-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-4); }
    h1 { font-size: var(--font-size-xl); margin: 0; }
    .form-card { margin-bottom: var(--space-4); }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: var(--space-3); }
    .error { color: var(--color-danger); font-size: var(--font-size-sm); }
    .muted { color: var(--text-faint); font-size: var(--font-size-sm); }
    .exam-list { display: flex; flex-direction: column; gap: var(--space-4); }
    .exam-head { display: flex; align-items: center; gap: var(--space-3); }
    .course-dot { width: 10px; height: 10px; border-radius: 50%; flex-shrink: 0; }
    .exam-title { flex: 1; display: flex; flex-direction: column; }
    .course-name { font-size: var(--font-size-xs); color: var(--text-faint); }
    .exam-date { display: flex; align-items: center; gap: var(--space-2); font-size: var(--font-size-sm); color: var(--text-secondary); }
    .btn-ghost.danger:hover { background: var(--color-danger-soft); color: var(--color-danger); }
    .readiness { margin-top: var(--space-3); padding-top: var(--space-3); border-top: 1px dashed var(--border); }
    .readiness h3 { font-size: var(--font-size-sm); color: var(--text-secondary); margin-bottom: var(--space-2); }
    .add-item { display: flex; gap: var(--space-2); margin-bottom: var(--space-3); }
    .add-item input {
      flex: 1; font-family: inherit; font-size: var(--font-size-sm);
      padding: var(--space-2) var(--space-3); border: 1px solid var(--border-strong);
      border-radius: var(--radius-sm); background: var(--bg-surface); color: var(--text-primary);
    }
    .items { list-style: none; margin: 0 0 var(--space-3); padding: 0; display: flex; flex-direction: column; gap: var(--space-1); font-size: var(--font-size-sm); }
    .items li { display: flex; align-items: center; justify-content: space-between; }
    .items .done { text-decoration: line-through; color: var(--text-faint); }
    .item-remove { padding: 0 var(--space-2); }
    .progress { height: 6px; background: var(--bg-surface-muted); border-radius: 999px; overflow: hidden; }
    .progress-bar { height: 100%; background: var(--color-success); transition: width var(--transition); }
    .progress-label { margin: var(--space-1) 0 0; font-size: var(--font-size-xs); color: var(--text-faint); }
  `,
})
export class ExamsPage implements OnInit {
  private readonly examsService = inject(ExamsService);
  private readonly coursesService = inject(CoursesService);
  private readonly toast = inject(ToastService);

  readonly exams = signal<Exam[]>([]);
  readonly courses = signal<Course[]>([]);
  readonly loading = signal(true);
  readonly busy = signal(false);
  readonly showForm = signal(false);
  readonly error = signal<string | null>(null);
  readonly topicDrafts: Record<string, string> = {};

  readonly form = { courseId: '', title: '', examDate: '' };

  ngOnInit(): void {
    this.loading.set(true);
    this.examsService.list().subscribe({
      next: ({ exams }) => {
        this.exams.set(exams);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
    this.coursesService.listActive().subscribe({
      next: ({ courses }) => this.courses.set(courses),
      error: () => this.courses.set([]),
    });
  }

  create(f: NgForm): void {
    if (!this.form.courseId || !this.form.title || !this.form.examDate) return;
    this.busy.set(true);
    this.error.set(null);
    this.examsService
      .create(this.form.courseId, this.form.title, this.form.examDate)
      .pipe(finalize(() => this.busy.set(false)))
      .subscribe({
        next: () => {
          this.toast.success('امتحان اضافه شد');
          f.resetForm({ courseId: this.form.courseId, title: '', examDate: '' });
          this.examsService.list().subscribe(({ exams }) => this.exams.set(exams));
        },
        error: (err: { error?: { message?: string } }) => {
          const msg = err.error?.message ?? 'افزودن امتحان ناموفق بود';
          this.error.set(msg);
          this.toast.error(msg);
        },
      });
  }

  addItem(exam: Exam, f: NgForm): void {
    const topic = this.topicDrafts[exam.id];
    if (!topic) return;
    this.busy.set(true);
    this.examsService
      .addItem(exam.id, topic)
      .pipe(
        finalize(() => {
          this.busy.set(false);
          delete this.topicDrafts[exam.id];
          f.resetForm({ topic: '' });
        }),
      )
      .subscribe(() => this.refreshExam(exam.id));
  }

  toggleItem(exam: Exam, itemId: string, isDone: boolean): void {
    this.examsService.toggleItem(itemId, isDone).subscribe(() => this.refreshExam(exam.id));
  }

  removeItem(exam: Exam, itemId: string): void {
    this.examsService.removeItem(itemId).subscribe(() => this.refreshExam(exam.id));
  }

  private refreshExam(examId: string): void {
    this.examsService.list().subscribe(({ exams }) => {
      this.exams.set(exams);
      void examId;
    });
  }

  remove(exam: Exam): void {
    if (!confirm(`امتحان «${exam.title}» حذف شود؟`)) return;
    this.examsService.remove(exam.id).subscribe(() => this.exams.update((list) => list.filter((e) => e.id !== exam.id)));
  }

  daysLeft(examDate: string): number {
    const diff = new Date(examDate).getTime() - Date.now();
    return Math.ceil(diff / (24 * 60 * 60 * 1000));
  }

  readinessPct(exam: Exam): number {
    if (exam.items.length === 0) return 0;
    const done = exam.items.filter((i) => i.isDone).length;
    return Math.round((done / exam.items.length) * 100);
  }
}
