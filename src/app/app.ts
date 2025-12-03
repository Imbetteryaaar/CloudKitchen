// app.component.ts (or app.ts)
import { Component, OnInit } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { AuthService } from './auth';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  template: `<router-outlet></router-outlet>`,
  styles: []
})
export class App implements OnInit {
  constructor(private authService: AuthService, private router: Router) {}

ngOnInit() {
  this.authService.findSession().subscribe(user => {
    if (user) {
      console.log('Session found:', user);
      this.authService.currentUser = user;
      localStorage.setItem('currentUser', JSON.stringify(user));
      this.router.navigate(['/dashboard']);
    } else {
      console.log('No session found');
      this.router.navigate(['/login']);
    }
  });
}

 
}