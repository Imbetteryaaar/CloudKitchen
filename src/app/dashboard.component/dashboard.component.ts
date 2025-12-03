import { Component, OnInit, OnDestroy } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Subject, interval } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { DashboardService } from '../dashboard.service';
import { AuthService } from '../auth';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule, RouterLink],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  user: any = null;
  recipeCount = 0;
  inventoryCount = 0;
  userCount = 0;
  private destroy$ = new Subject<void>();

  constructor(
    private dashboardService: DashboardService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    // Check session from backend
    this.authService.findSession().subscribe(user => {
      if (!user) {
        console.log('No session found, redirecting to login');
        this.router.navigate(['/login']);
        return;
      }

      this.user = user;
      console.log('Dashboard loaded for:', this.user.email);

      // Load initial stats
      this.loadDashboardData();

      // Refresh dashboard data every 30 seconds
      interval(30000)
        .pipe(takeUntil(this.destroy$))
        .subscribe(() => this.loadDashboardData());
    });
  }

  loadDashboardData(): void {
    this.dashboardService.getDashboardData().subscribe({
      next: data => {
        this.recipeCount = data.recipeCount;
        this.inventoryCount = data.inventoryCount;
        this.userCount = data.userCount;
      },
      error: err => console.error('Dashboard fetch error', err)
    });
  }

  logout(): void {
    this.authService.logout().subscribe(() => {
      console.log('Logged out');
      this.user = null;
      this.router.navigate(['/login']);
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
