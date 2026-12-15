import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { AppNotification, Exam, ReportOverview, StudySession, Task, TaskPriority, TaskStatus } from './api.models';

@Injectable({ providedIn: 'root' })
export class TasksService {
  private readonly http = inject(HttpClient);

  list(filters?: { status?: TaskStatus; courseId?: string; from?: string; to?: string }): Observable<{ tasks: Task[] }> {
    const params: Record<string, string> = {};
    if (filters?.status) params['status'] = filters.status;
    if (filters?.courseId) params['courseId'] = filters.courseId;
    if (filters?.from) params['from'] = filters.from;
    if (filters?.to) params['to'] = filters.to;
    return this.http.get<{ tasks: Task[] }>('/api/tasks', { params });
  }

  today(): Observable<{ tasks: Task[] }> {
    return this.http.get<{ tasks: Task[] }>('/api/tasks/today');
  }

  upcoming(days = 7): Observable<{ tasks: Task[] }> {
    return this.http.get<{ tasks: Task[] }>('/api/tasks/upcoming', { params: { days: String(days) } });
  }

  get(id: string): Observable<{ task: Task }> {
    return this.http.get<{ task: Task }>(`/api/tasks/${id}`);
  }

  create(courseId: string, data: { title: string; description?: string; type?: string; priority?: TaskPriority; dueDate?: string }): Observable<{ task: Task }> {
    return this.http.post<{ task: Task }>(`/api/tasks/course/${courseId}`, data);
  }

  update(id: string, data: Partial<{ title: string; description: string; type: string; priority: TaskPriority; status: TaskStatus; dueDate: string }>): Observable<{ task: Task }> {
    return this.http.patch<{ task: Task }>(`/api/tasks/${id}`, data);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`/api/tasks/${id}`);
  }

  addSubtask(taskId: string, title: string): Observable<{ subtask: { id: string } }> {
    return this.http.post<{ subtask: { id: string } }>(`/api/tasks/${taskId}/subtasks`, { title });
  }

  toggleSubtask(subtaskId: string, isDone: boolean): Observable<void> {
    return this.http.patch<void>(`/api/tasks/subtasks/${subtaskId}`, { isDone });
  }

  removeSubtask(subtaskId: string): Observable<void> {
    return this.http.delete<void>(`/api/tasks/subtasks/${subtaskId}`);
  }
}

@Injectable({ providedIn: 'root' })
export class ExamsService {
  private readonly http = inject(HttpClient);

  list(): Observable<{ exams: Exam[] }> {
    return this.http.get<{ exams: Exam[] }>('/api/exams');
  }

  create(courseId: string, title: string, examDate: string): Observable<{ exam: Exam }> {
    return this.http.post<{ exam: Exam }>(`/api/exams/course/${courseId}`, { title, examDate });
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`/api/exams/${id}`);
  }

  addItem(examId: string, topic: string): Observable<void> {
    return this.http.post<void>(`/api/exams/${examId}/items`, { topic });
  }

  toggleItem(itemId: string, isDone: boolean): Observable<void> {
    return this.http.patch<void>(`/api/exams/items/${itemId}`, { isDone });
  }

  removeItem(itemId: string): Observable<void> {
    return this.http.delete<void>(`/api/exams/items/${itemId}`);
  }
}

@Injectable({ providedIn: 'root' })
export class StudyService {
  private readonly http = inject(HttpClient);

  list(from?: string, to?: string): Observable<{ sessions: StudySession[] }> {
    const params: Record<string, string> = {};
    if (from) params['from'] = from;
    if (to) params['to'] = to;
    return this.http.get<{ sessions: StudySession[] }>('/api/study/sessions', { params });
  }

  create(data: { courseId?: string; taskId?: string; plannedStart: string; plannedEnd: string }): Observable<{ session: StudySession }> {
    return this.http.post<{ session: StudySession }>('/api/study/sessions', data);
  }

  update(id: string, data: { status?: 'planned' | 'done' | 'missed'; actualMinutes?: number }): Observable<void> {
    return this.http.patch<void>(`/api/study/sessions/${id}`, data);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`/api/study/sessions/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class NotificationsService {
  private readonly http = inject(HttpClient);

  list(unreadOnly = false): Observable<AppNotification[]> {
    return this.http.get<AppNotification[]>('/api/notifications', {
      params: unreadOnly ? { unread: '1' } : {},
    });
  }

  unreadCount(): Observable<{ count: number }> {
    return this.http.get<{ count: number }>('/api/notifications/unread-count');
  }

  scan(): Observable<{ created: number }> {
    return this.http.post<{ created: number }>('/api/notifications/scan', {});
  }

  markRead(id: string): Observable<void> {
    return this.http.patch<void>(`/api/notifications/${id}/read`, {});
  }

  markAllRead(): Observable<void> {
    return this.http.post<void>('/api/notifications/read-all', {});
  }
}

@Injectable({ providedIn: 'root' })
export class ReportsService {
  private readonly http = inject(HttpClient);

  overview(termId?: string): Observable<ReportOverview> {
    return this.http.get<ReportOverview>('/api/reports/overview', {
      params: termId ? { termId } : {},
    });
  }
}
