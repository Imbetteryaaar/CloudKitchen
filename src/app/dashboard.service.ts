
// dashboard.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, timer } from 'rxjs';
import { switchMap } from 'rxjs/operators';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private apiUrl = 'http://localhost:8080/api/34380884/dashboard-data';

  constructor(private http: HttpClient) {}

  getDashboardData(): Observable<any> {
    return this.http.get<any>(this.apiUrl);
  }

  getDashboardDataPeriodic(): Observable<any> {
    return timer(0, 30000).pipe(
      switchMap(() => this.http.get<any>(this.apiUrl))
    );
  }
}