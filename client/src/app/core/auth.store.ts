import { Injectable, signal } from '@angular/core';

export interface AuthUser {
  id: string;
  email: string;
  displayName: string;
  role: string;
  theme: string;
  digitLocale: string;
}

@Injectable({ providedIn: 'root' })
export class AuthStore {
  readonly user = signal<AuthUser | null>(null);
  readonly accessToken = signal<string | null>(null);

  get isAuthenticated(): boolean {
    return this.accessToken() !== null;
  }

  setSession(user: AuthUser, accessToken: string): void {
    this.user.set(user);
    this.accessToken.set(accessToken);
  }

  setAccessToken(accessToken: string): void {
    this.accessToken.set(accessToken);
  }

  clear(): void {
    this.user.set(null);
    this.accessToken.set(null);
  }
}
