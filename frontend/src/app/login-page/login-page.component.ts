import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login-page',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.css'
})
export class LoginPageComponent {
  loginForm: FormGroup;

  constructor(private fb: FormBuilder, private router: Router) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  onSubmit() {
    if (this.loginForm.valid) {
      const email = this.loginForm.get('email')?.value;
      const password = this.loginForm.get('password')?.value;

      // Mock authentication and role determination based on email
      // In a real app, this role would come from a backend auth service
      let role = 'customer';
      if (email.includes('admin') || email.includes('manager')) {
        role = 'admin';
      } else if (email.includes('pilot') || email.includes('attendant')) {
        role = 'crew';
      }

      // Route based on role
      if (role === 'admin' || role === 'manager') {
        this.router.navigate(['/admin']);
      } else if (role === 'pilot' || role === 'flight attendant' || role === 'crew') {
        this.router.navigate(['/crew']);
      } else {
        this.router.navigate(['/customer']);
      }
    } else {
      this.loginForm.markAllAsTouched();
    }
  }
}
