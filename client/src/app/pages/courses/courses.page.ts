import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
import { finalize } from 'rxjs';
import { CoursesService, TermsService } from '../../core/academic.service';
import { ToastService } from '../../core/toast.service';
import { Course, CourseDetail, Term } from '../../core/api.models';

@Component({
  selector: 'app-courses',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule],
  template: `
    <header class="page-head">
      <h1>درس‌ها</h1>
      <div class="head-actions">
        <button class="btn btn-outline" type="button" (click)="showTermForm.set(!showTermForm())">ترم جدید</button>
        <button class="btn btn-primary" type="button" (click)="showCourseForm.set(!showCourseForm())">+ درس جدید</button>
      </div>
    </header>

    @if (terms().length > 0) {
      <div class="term-bar card">
        <label for="term-select">ترم:</label>
        <select id="term-select" [value]="selectedTermId()" (change)="selectTerm($any($event.target).value)">
          @for (term of terms(); track term.id) {
            <option [value]="term.id" [selected]="term.id === selectedTermId()">
              {{ term.title }} @if (term.isActive) { (فعال) }
            </option>
          }
        </select>
        @if (!selectedTerm()?.isActive) {
          <button class="btn btn-outline btn-activate" type="button" (click)="activateSelected()">
            فعال‌سازی این ترم
          </button>
        }
      </div>
    }

    @if (showTermForm()) {
      <section class="card form-card">
        <h2>ترم جدید</h2>
        <form #tf="ngForm" (ngSubmit)="createTerm(tf)">
          <div class="form-grid">
            <div class="field">
              <label>عنوان ترم</label>
              <input name="title" type="text" required minlength="2" [(ngModel)]="termForm.title" />
            </div>
            <div class="field">
              <label>تاریخ شروع</label>
              <input name="startDate" type="date" required [(ngModel)]="termForm.startDate" />
            </div>
            <div class="field">
              <label>تاریخ پایان</label>
              <input name="endDate" type="date" required [(ngModel)]="termForm.endDate" />
            </div>
          </div>
          @if (termError()) { <p class="error">{{ termError() }}</p> }
          <button class="btn btn-primary" type="submit" [disabled]="tf.invalid || busy()">افزودن ترم</button>
        </form>
      </section>
    }

    @if (showCourseForm()) {
      <section class="card form-card">
        <h2>درس جدید</h2>
        @if (terms().length === 0) {
          <p class="muted">اول یک ترم بسازید.</p>
        } @else {
          <form #cf="ngForm" (ngSubmit)="createCourse(cf)">
            <div class="form-grid">
              <div class="field">
                <label>نام درس</label>
                <input name="name" type="text" required minlength="2" [(ngModel)]="courseForm.name" />
              </div>
              <div class="field">
                <label>استاد</label>
                <input name="teacherName" type="text" [(ngModel)]="courseForm.teacherName" />
              </div>
              <div class="field">
                <label>تعداد واحد</label>
                <input name="unitCount" type="number" min="1" max="12" required [(ngModel)]="courseForm.unitCount" />
              </div>
              <div class="field">
                <label>رنگ</label>
                <input name="color" type="color" [(ngModel)]="courseForm.color" />
              </div>
            </div>
            @if (courseError()) { <p class="error">{{ courseError() }}</p> }
            <button class="btn btn-primary" type="submit" [disabled]="cf.invalid || busy()">افزودن درس</button>
          </form>
        }
      </section>
    }

    @if (loading()) {
      <p class="muted">در حال بارگذاری…</p>
    } @else if (courses().length === 0) {
      <div class="card empty-state">هنوز درسی برای این ترم ثبت نشده است.</div>
    } @else {
      <div class="course-grid">
        @for (course of courses(); track course.id) {
          <article class="card course-card" [style.border-inline-start-color]="course.color">
            <h2 class="course-name">{{ course.name }}</h2>
            @if (course.teacherName) {
              <p class="teacher">{{ course.teacherName }}</p>
            }
            <p class="units">{{ course.unitCount }} واحد</p>
            <div class="course-actions">
              <button class="btn btn-ghost" type="button" (click)="toggleDetail(course)">
                {{ detailId() === course.id ? 'بستن جزئیات' : 'جزئیات' }}
              </button>
              <button class="btn btn-ghost danger" type="button" (click)="remove(course)">حذف</button>
            </div>
            @if (detailId() === course.id) {
              @if (courseDetail(); as detail) {
                <dl class="detail">
                  <div><dt>تکالیف</dt><dd>{{ detail.totalTasks }} ({{ detail.doneTasks }} انجام‌شده)</dd></div>
                  <div><dt>پیشرفت</dt><dd>{{ detail.progressPct }}٪</dd></div>
                  <div><dt>مطالعه ثبت‌شده</dt><dd>{{ detail.studyMinutes }} دقیقه</dd></div>
                  <div><dt>امتحانات</dt><dd>{{ detail.exams.length }}</dd></div>
                </dl>
              }
            }
          </article>
        }
      </div>
    }
  `,
  styles: `
    .page-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-4); }
    h1 { font-size: var(--font-size-xl); margin: 0; }
    .head-actions { display: flex; gap: var(--space-2); }
    .term-bar { display: flex; align-items: center; gap: var(--space-3); margin-bottom: var(--space-4); padding: var(--space-3) var(--space-4); }
    .term-bar select { font-family: inherit; padding: var(--space-1) var(--space-3); border: 1px solid var(--border-strong); border-radius: var(--radius-sm); background: var(--bg-surface); color: var(--text-primary); }
    .form-card { margin-bottom: var(--space-4); }
    .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: var(--space-3); }
    .error { color: var(--color-danger); font-size: var(--font-size-sm); }
    .muted { color: var(--text-faint); }
    .course-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(260px, 1fr)); gap: var(--space-4); }
    .course-card { border-inline-start: 4px solid var(--color-primary); }
    .course-name { font-size: var(--font-size-lg); margin-bottom: var(--space-1); }
    .teacher, .units { margin: 0; font-size: var(--font-size-sm); color: var(--text-secondary); }
    .course-actions { display: flex; gap: var(--space-1); margin-top: var(--space-3); }
    .btn-ghost.danger:hover { background: var(--color-danger-soft); color: var(--color-danger); }
    .detail { margin: var(--space-3) 0 0; padding-top: var(--space-3); border-top: 1px dashed var(--border); display: flex; flex-direction: column; gap: var(--space-1); font-size: var(--font-size-sm); }
    .detail div { display: flex; justify-content: space-between; }
    .detail dt { color: var(--text-faint); }
    .detail dd { margin: 0; }
  `,
})
export class CoursesPage implements OnInit {
  private readonly termsService = inject(TermsService);
  private readonly coursesService = inject(CoursesService);
  private readonly toast = inject(ToastService);

  readonly terms = signal<Term[]>([]);
  readonly selectedTermId = signal<string>('');
  readonly courses = signal<Course[]>([]);
  readonly detailId = signal<string>('');
  readonly courseDetail = signal<CourseDetail | null>(null);
  readonly loading = signal(true);
  readonly busy = signal(false);
  readonly showTermForm = signal(false);
  readonly showCourseForm = signal(false);
  readonly termError = signal<string | null>(null);
  readonly courseError = signal<string | null>(null);

  readonly termForm = { title: '', startDate: '', endDate: '' };
  readonly courseForm = { name: '', teacherName: '', unitCount: 3, color: '#2f6f5e' };

  ngOnInit(): void {
    void this.reloadTerms();
  }

  reloadTerms(): Promise<void> {
    this.loading.set(true);
    return new Promise((resolve) => {
      this.termsService.list().subscribe({
        next: ({ terms }) => {
          this.terms.set(terms);
          const active = terms.find((t) => t.isActive) ?? terms[0];
          if (active) {
            this.selectedTermId.set(active.id);
            void this.reloadCourses(active.id);
          } else {
            this.courses.set([]);
            this.loading.set(false);
          }
          resolve();
        },
        error: () => {
          this.loading.set(false);
          resolve();
        },
      });
    });
  }

  selectTerm(termId: string): void {
    this.selectedTermId.set(termId);
    void this.reloadCourses(termId);
  }

  selectedTerm(): Term | null {
    return this.terms().find((t) => t.id === this.selectedTermId()) ?? null;
  }

  activateSelected(): void {
    const termId = this.selectedTermId();
    if (!termId) return;
    this.termsService.activate(termId).subscribe({
      next: () => this.toast.success('ترم فعال شد — حالا می‌توانید تکلیف اضافه کنید'),
      error: () => this.toast.error('فعال‌سازی ترم ناموفق بود'),
    });
  }

  reloadCourses(termId: string): void {
    this.loading.set(true);
    this.coursesService.listByTerm(termId).subscribe({
      next: ({ courses }) => {
        this.courses.set(courses);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  createTerm(f: NgForm): void {
    this.busy.set(true);
    this.termError.set(null);
    this.termsService
      .create(this.termForm.title, this.termForm.startDate, this.termForm.endDate)
      .pipe(finalize(() => this.busy.set(false)))
      .subscribe({
        next: ({ term }) => {
          f.resetForm({ title: '', startDate: '', endDate: '' });
          this.showTermForm.set(false);
          // ترم تازه را فعال می‌کنیم تا درس‌ها و تکالیف بلافاصله در دسترس باشند
          this.termsService.activate(term.id).subscribe({
            complete: () => {
              void this.reloadTerms().then(() => this.selectTerm(term.id));
            },
          });
        },
        error: (err: { error?: { message?: string } }) => this.termError.set(err.error?.message ?? 'ایجاد ترم ناموفق بود'),
      });
  }

  createCourse(f: NgForm): void {
    const termId = this.selectedTermId();
    if (!termId) return;
    this.busy.set(true);
    this.courseError.set(null);
    this.coursesService
      .create(termId, {
        name: this.courseForm.name,
        color: this.courseForm.color,
        unitCount: Number(this.courseForm.unitCount),
        ...(this.courseForm.teacherName ? { teacherName: this.courseForm.teacherName } : {}),
      })
      .pipe(finalize(() => this.busy.set(false)))
      .subscribe({
        next: () => {
          this.toast.success('درس اضافه شد');
          f.resetForm({ name: '', teacherName: '', unitCount: 3, color: '#2f6f5e' });
          void this.reloadCourses(termId);
        },
        error: (err: { error?: { message?: string } }) => this.courseError.set(err.error?.message ?? 'ایجاد درس ناموفق بود'),
      });
  }

  toggleDetail(course: Course): void {
    if (this.detailId() === course.id) {
      this.detailId.set('');
      return;
    }
    this.detailId.set(course.id);
    this.courseDetail.set(null);
    this.coursesService.detail(course.id).subscribe({
      next: (detail) => this.courseDetail.set(detail),
      error: () => this.courseDetail.set(null),
    });
  }

  remove(course: Course): void {
    if (!confirm(`درس «${course.name}» و همه تکالیف و امتحاناتش حذف شود؟`)) return;
    this.coursesService.remove(course.id).subscribe(() => void this.reloadCourses(this.selectedTermId()));
  }
}
