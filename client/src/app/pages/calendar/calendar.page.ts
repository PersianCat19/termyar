import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import * as jalaali from 'jalaali-js';
import { ExamsService, TasksService } from '../../core/planner.service';
import { Exam, Task } from '../../core/api.models';

interface CalendarDay {
  jy: number;
  jm: number;
  jd: number;
  gDate: Date;
  inMonth: boolean;
  tasks: Task[];
  exams: Exam[];
}

const WEEKDAY_LABELS = ['شنبه', 'یک‌شنبه', 'دوشنبه', 'سه‌شنبه', 'چهارشنبه', 'پنج‌شنبه', 'جمعه'];
const MONTH_NAMES = [
  'فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور',
  'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند',
];

@Component({
  selector: 'app-calendar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="page-head">
      <h1>تقویم تحصیلی</h1>
      <div class="month-nav">
        <button class="btn btn-ghost" type="button" (click)="changeMonth(-1)">ماه قبل ›</button>
        <strong>{{ monthName() }} {{ jy() }}</strong>
        <button class="btn btn-ghost" type="button" (click)="changeMonth(1)">‹ ماه بعد</button>
      </div>
    </header>

    <div class="legend">
      <span class="legend-item"><span class="dot task-dot"></span>مهلت تکلیف</span>
      <span class="legend-item"><span class="dot exam-dot"></span>امتحان</span>
      <span class="legend-item today-legend">امروز</span>
    </div>

    <div class="calendar card">
      <div class="weekdays">
        @for (label of weekdayLabels; track label) {
          <span class="weekday">{{ label }}</span>
        }
      </div>
      <div class="days">
        @for (day of days(); track day.jd + '-' + day.jm) {
          <div
            class="day"
            [class.other-month]="!day.inMonth"
            [class.today]="isToday(day)"
          >
            <span class="day-num">{{ day.jd }}</span>
            @if (day.tasks.length > 0) {
              <span class="chip task-chip" [title]="day.tasks.map(t => t.title).join('، ')">
                {{ day.tasks.length }} تکلیف
              </span>
            }
            @if (day.exams.length > 0) {
              <span class="chip exam-chip" [title]="day.exams.map(e => e.title).join('، ')">
                {{ day.exams.length }} امتحان
              </span>
            }
          </div>
        }
      </div>
    </div>
  `,
  styles: `
    .page-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: var(--space-3); flex-wrap: wrap; gap: var(--space-2); }
    h1 { font-size: var(--font-size-xl); margin: 0; }
    .month-nav { display: flex; align-items: center; gap: var(--space-2); }
    .legend { display: flex; gap: var(--space-4); margin-bottom: var(--space-3); font-size: var(--font-size-sm); color: var(--text-secondary); }
    .legend-item { display: flex; align-items: center; gap: var(--space-1); }
    .dot { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
    .task-dot { background: var(--color-accent); }
    .exam-dot { background: var(--color-danger); }
    .today-legend { font-weight: 700; color: var(--color-primary); }
    .calendar { padding: var(--space-3); }
    .weekdays { display: grid; grid-template-columns: repeat(7, 1fr); text-align: center; font-size: var(--font-size-xs); color: var(--text-faint); margin-bottom: var(--space-2); }
    .days { display: grid; grid-template-columns: repeat(7, 1fr); gap: 4px; }
    .day {
      min-height: 64px;
      border: 1px solid var(--border);
      border-radius: var(--radius-sm);
      padding: var(--space-1);
      display: flex;
      flex-direction: column;
      gap: 2px;
      font-size: var(--font-size-xs);
    }
    .day.other-month { opacity: 0.4; background: var(--bg-surface-muted); }
    .day.today { border-color: var(--color-primary); border-width: 2px; }
    .day-num { font-weight: 600; }
    .chip {
      border-radius: 999px;
      padding: 0 var(--space-1);
      font-size: 0.6rem;
      text-align: center;
      overflow: hidden;
      white-space: nowrap;
    }
    .task-chip { background: var(--color-accent-soft); color: var(--color-accent); }
    .exam-chip { background: var(--color-danger-soft); color: var(--color-danger); }
  `,
})
export class CalendarPage implements OnInit {
  private readonly tasksService = inject(TasksService);
  private readonly examsService = inject(ExamsService);

  readonly weekdayLabels = WEEKDAY_LABELS;
  readonly days = signal<CalendarDay[]>([]);
  readonly jy = signal(0);
  readonly jm = signal(0);

  private allTasks: Task[] = [];
  private allExams: Exam[] = [];

  ngOnInit(): void {
    const today = new Date();
    const j = jalaali.toJalaali(today);
    this.jy.set(j.jy);
    this.jm.set(j.jm);
    this.loadData();
  }

  monthName(): string {
    return MONTH_NAMES[this.jm() - 1] ?? '';
  }

  changeMonth(delta: number): void {
    let jm = this.jm() + delta;
    let jy = this.jy();
    if (jm < 1) {
      jm = 12;
      jy -= 1;
    } else if (jm > 12) {
      jm = 1;
      jy += 1;
    }
    this.jy.set(jy);
    this.jm.set(jm);
    this.buildGrid();
  }

  private loadData(): void {
    // بازه گسترده برای پوشش ماه جلالی جاری و همسایه‌ها
    const now = new Date();
    const from = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString();
    const to = new Date(now.getFullYear(), now.getMonth() + 2, 0).toISOString();
    this.tasksService.list({ from, to }).subscribe(({ tasks }) => {
      this.allTasks = tasks;
      this.examsService.list().subscribe(({ exams }) => {
        this.allExams = exams;
        this.buildGrid();
      });
    });
  }

  private buildGrid(): void {
    const jy = this.jy();
    const jm = this.jm();
    const firstGregorian = jalaali.toGregorian(jy, jm, 1);
    const firstDate = new Date(firstGregorian.gy, firstGregorian.gm - 1, firstGregorian.gd);
    const daysInMonth = jalaali.jalaaliMonthLength(jy, jm);

    const grid: CalendarDay[] = [];
    // شنبه = ابتدای هفته ایرانی؛ getDay یک‌شنبه=0…جمعه=6 → تبدیل
    const leading = (firstDate.getDay() + 1) % 7;

    const pushDay = (date: Date, inMonth: boolean) => {
      const j = jalaali.toJalaali(date);
      const dayStart = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
      grid.push({
        jy: j.jy,
        jm: j.jm,
        jd: j.jd,
        gDate: date,
        inMonth,
        tasks: this.allTasks.filter(
          (t) => t.dueDate && new Date(t.dueDate) >= dayStart && new Date(t.dueDate) < dayEnd,
        ),
        exams: this.allExams.filter(
          (e) => new Date(e.examDate) >= dayStart && new Date(e.examDate) < dayEnd,
        ),
      });
    };

    for (let i = leading - 1; i >= 0; i--) {
      const d = new Date(firstDate);
      d.setDate(d.getDate() - i - 0);
      d.setDate(firstDate.getDate() - i);
      pushDay(d, false);
    }
    for (let jd = 1; jd <= daysInMonth; jd++) {
      const g = jalaali.toGregorian(jy, jm, jd);
      pushDay(new Date(g.gy, g.gm - 1, g.gd), true);
    }
    const remaining = (7 - (grid.length % 7)) % 7;
    for (let i = 1; i <= remaining; i++) {
      const last = grid[grid.length - 1].gDate;
      const d = new Date(last);
      d.setDate(d.getDate() + 1);
      pushDay(d, false);
    }
    this.days.set(grid);
  }

  isToday(day: CalendarDay): boolean {
    const now = new Date();
    return (
      day.gDate.getFullYear() === now.getFullYear() &&
      day.gDate.getMonth() === now.getMonth() &&
      day.gDate.getDate() === now.getDate()
    );
  }
}
