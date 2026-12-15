// مدل‌های متناظر با API سرور

export interface Term {
  id: string;
  title: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
}

export interface Course {
  id: string;
  termId: string;
  name: string;
  color: string;
  unitCount: number;
  teacherName: string | null;
}

export interface CourseDetail extends Course {
  totalTasks: number;
  doneTasks: number;
  openTasks: number;
  progressPct: number;
  studyMinutes: number;
  exams: { id: string; title: string; examDate: string }[];
}

export type TaskStatus = 'todo' | 'doing' | 'done' | 'late';
export type TaskPriority = 'low' | 'medium' | 'high';

export interface Subtask {
  id: string;
  taskId: string;
  title: string;
  isDone: boolean;
  order: number;
}

export interface Task {
  id: string;
  courseId: string;
  course?: { id: string; name: string; color: string };
  title: string;
  description: string | null;
  type: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string | null;
  isOverdue?: boolean;
  subtasks: Subtask[];
}

export interface Exam {
  id: string;
  courseId: string;
  course?: { id: string; name: string; color: string };
  title: string;
  examDate: string;
  items: ReadinessItem[];
}

export interface ReadinessItem {
  id: string;
  examId: string;
  topic: string;
  isDone: boolean;
}

export interface StudySession {
  id: string;
  courseId: string | null;
  taskId: string | null;
  course?: { id: string; name: string; color: string };
  plannedStart: string;
  plannedEnd: string;
  actualMinutes: number | null;
  status: 'planned' | 'done' | 'missed';
}

export interface AppNotification {
  id: string;
  type: string;
  payload: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface ReportOverview {
  term: { id: string; title: string; startDate: string; endDate: string };
  totalTasks: number;
  tasksByStatus: Record<TaskStatus, number>;
  weeklyStudyMinutes: number;
  courses: {
    id: string;
    name: string;
    color: string;
    unitCount: number;
    totalTasks: number;
    doneTasks: number;
    progressPct: number;
    weeklyOnTimeTasks: number;
    weeklyStudyMinutes: number;
    upcomingExams: { id: string; title: string; examDate: string }[];
  }[];
}

export const taskStatusLabels: Record<TaskStatus, string> = {
  todo: 'انجام نشده',
  doing: 'در حال انجام',
  done: 'انجام شده',
  late: 'دیرکرد',
};

export const taskPriorityLabels: Record<TaskPriority, string> = {
  low: 'کم',
  medium: 'متوسط',
  high: 'زیاد',
};

export const taskTypeLabels: Record<string, string> = {
  assignment: 'تکلیف',
  project: 'پروژه',
  reading: 'مطالعه',
  other: 'سایر',
};
