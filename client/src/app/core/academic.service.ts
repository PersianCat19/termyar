import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Course, CourseDetail, Term } from './api.models';

@Injectable({ providedIn: 'root' })
export class TermsService {
  private readonly http = inject(HttpClient);

  list(): Observable<{ terms: Term[] }> {
    return this.http.get<{ terms: Term[] }>('/api/terms');
  }

  create(title: string, startDate: string, endDate: string): Observable<{ term: Term }> {
    return this.http.post<{ term: Term }>('/api/terms', { title, startDate, endDate });
  }

  activate(id: string): Observable<void> {
    return this.http.post<void>(`/api/terms/${id}/activate`, {});
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`/api/terms/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class CoursesService {
  private readonly http = inject(HttpClient);

  listActive(): Observable<{ courses: Course[] }> {
    return this.http.get<{ courses: Course[] }>('/api/courses/active');
  }

  listByTerm(termId: string): Observable<{ courses: Course[] }> {
    return this.http.get<{ courses: Course[] }>(`/api/courses/term/${termId}`);
  }

  detail(id: string): Observable<CourseDetail> {
    return this.http.get<CourseDetail>(`/api/courses/${id}`);
  }

  create(termId: string, data: { name: string; color: string; unitCount: number; teacherName?: string }): Observable<{ course: Course }> {
    return this.http.post<{ course: Course }>(`/api/courses/term/${termId}`, data);
  }

  update(id: string, data: Partial<Pick<Course, 'name' | 'color' | 'unitCount' | 'teacherName'>>): Observable<{ course: Course }> {
    return this.http.patch<{ course: Course }>(`/api/courses/${id}`, data);
  }

  remove(id: string): Observable<void> {
    return this.http.delete<void>(`/api/courses/${id}`);
  }
}
