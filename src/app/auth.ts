import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { tap, catchError } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private baseUrl = '/api/34380884/users';
  currentUser: any = null;

  constructor(private http: HttpClient) {
    this.loadStoredUser();
  }

  private loadStoredUser() {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      try {
        this.currentUser = JSON.parse(storedUser);
      } catch {
        localStorage.removeItem('currentUser');
        this.currentUser = null;
      }
    }
  }

   login(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/login`, data).pipe(
      tap((response: any) => {
        if (response?.user) {
          this.currentUser = response.user;
          localStorage.setItem('currentUser', JSON.stringify(response.user));
        }
      }),
      catchError((error: any) => of({ error: error.error?.error || 'Login failed' }))
    );
  }

  register(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/register`, data).pipe(
      tap((response: any) => {
        if (response?.user) {
          this.currentUser = response.user;
          localStorage.setItem('currentUser', JSON.stringify(response.user));
        }
      }),
      catchError((error: any) => of({ error: error.error?.error || 'Registration failed' }))
    );
  }

  logout(): Observable<any> {
    if (!this.currentUser) return of(true);

    return this.http.post(`${this.baseUrl}/logout`, { userId: this.currentUser.userId }).pipe(
      tap(() => {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
      }),
      catchError(() => {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        return of(null);
      })
    );
  }

 findSession(): Observable<any> {
  const userId = this.currentUser?.userId; // get current user from localStorage
  if (!userId) return of(null);

  return this.http.get(`${this.baseUrl}/findsession?userId=${userId}`).pipe(
    tap((user: any) => {
      if (user) {
        this.currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
      } else {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
      }
    }),
    catchError(() => {
      this.currentUser = null;
      localStorage.removeItem('currentUser');
      return of(null);
    })
  );
}


  getCurrentUser() {
    return this.currentUser;
  }

  isLoggedIn(): boolean {
    return this.currentUser !== null;
  }

  getRole(): string | null {
  return this.currentUser?.role || null;
}

  getAll(): Observable<any> {
    return this.http.get(this.baseUrl);
  }
}
