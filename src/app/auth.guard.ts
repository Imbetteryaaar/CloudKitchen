import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { AuthService } from './auth';

export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // Restore current user from localStorage if missing
  if (!auth.getCurrentUser()) {
    const storedUser = localStorage.getItem('currentUser');
    if (storedUser) {
      try {
        auth['currentUser'] = JSON.parse(storedUser);
      } catch {
        localStorage.removeItem('currentUser');
      }
    }
  }

  // Check login state
  if (!auth.isLoggedIn()) {
    return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
  }

  // Role-based access
  const allowedRoles: string[] = route.data?.['roles'] || [];
  const userRole = auth.getRole();

  if (allowedRoles.length && !allowedRoles.includes(userRole!)) {
    alert('Access denied for your role.');
    return router.createUrlTree(['/dashboard']);
  }

  return true;
};
