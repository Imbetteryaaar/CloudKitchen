import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../auth';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [FormsModule, CommonModule, RouterLink],
  templateUrl: './register.html'
})
export class Register {
  fullname = '';
  email = '';
  password = '';
  role = 'chef';
  phone = '';
  errorMessage = '';

  constructor(private authService: AuthService, private router: Router) {}

  onRegister() {
    const emailRegex = /^\S+@\S+\.\S+$/;
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
    const phoneRegex = /^\+61-[0-9]{1,2}[0-9\-]{6,}$/;

    if (!emailRegex.test(this.email)) {
      this.errorMessage = 'Invalid email format';
      return;
    }
    if (!passwordRegex.test(this.password)) {
      this.errorMessage = 'Password must be 8+ chars, include uppercase, lowercase, number, special char';
      return;
    }
    if (!phoneRegex.test(this.phone)) {
      this.errorMessage = 'Invalid Australian phone number format';
      return;
    }

    const user = {
      fullname: this.fullname,
      email: this.email,
      password: this.password,
      role: this.role,
      phone: this.phone
    };

    this.authService.register(user).subscribe({
      next: () => this.router.navigate(['/login']),
      error: err => this.errorMessage = err.error?.error || 'Error registering user'
    });
  }
}
