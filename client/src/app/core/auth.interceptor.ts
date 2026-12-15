import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, from, switchMap, throwError } from 'rxjs';
import { AuthStore } from './auth.store';

let refreshInFlight: Promise<boolean> | null = null;

function refreshAccessToken(auth: AuthStore, router: Router): Promise<boolean> {
  if (!refreshInFlight) {
    refreshInFlight = fetch('/api/auth/refresh', { method: 'POST', credentials: 'include' })
      .then(async (res) => {
        if (!res.ok) return false;
        const data = (await res.json()) as { accessToken: string };
        auth.setAccessToken(data.accessToken);
        return true;
      })
      .catch(() => false)
      .finally(() => {
        refreshInFlight = null;
      });
  }
  return refreshInFlight;
}

function signOut(auth: AuthStore, router: Router): void {
  auth.clear();
  void router.navigate(['/login']);
}

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthStore);
  const router = inject(Router);

  const withToken = auth.accessToken()
    ? req.clone({ setHeaders: { Authorization: `Bearer ${auth.accessToken()}` } })
    : req;

  return next(withToken).pipe(
    catchError((error: unknown) => {
      const is401 = error instanceof HttpErrorResponse && error.status === 401;
      const isAuthCall = req.url.includes('/api/auth/');
      if (!is401 || isAuthCall) return throwError(() => error);

      return from(refreshAccessToken(auth, router)).pipe(
        switchMap((ok) => {
          if (!ok) {
            signOut(auth, router);
            return throwError(() => error);
          }
          return next(
            req.clone({ setHeaders: { Authorization: `Bearer ${auth.accessToken()}` } }),
          );
        }),
      );
    }),
  );
};
