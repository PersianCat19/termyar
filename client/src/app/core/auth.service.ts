import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { AuthStore, AuthUser } from './auth.store';

interface AuthResponse {
  accessToken: string;
  user: AuthUser;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthStore);

  register(email: string, password: string, displayName: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>('/api/auth/register', { email, password, displayName })
      .pipe(tap((res) => this.auth.setSession(res.user, res.accessToken)));
  }

  login(email: string, password: string): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>('/api/auth/login', { email, password })
      .pipe(tap((res) => this.auth.setSession(res.user, res.accessToken)));
  }

  logout(): void {
    this.http.post('/api/auth/logout', {}).subscribe({
      complete: () => this.auth.clear(),
      error: () => this.auth.clear(),
    });
  }

  // بازیابی نشست بعد از رفرش صفحه — از طریق کوکی refresh token
  async restoreSession(): Promise<void> {
    if (this.auth.isAuthenticated) return;
    try {
      const refreshRes = await fetch('/api/auth/refresh', {
        method: 'POST',
        credentials: 'include',
      });
      if (!refreshRes.ok) return;
      const { accessToken } = (await refreshRes.json()) as { accessToken: string };
      const meRes = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!meRes.ok) return;
      const user = (await meRes.json()) as AuthUser;
      this.auth.setSession(user, accessToken);
    } catch {
      return;
    }
  }
}
