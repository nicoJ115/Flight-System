import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { Auth, signInWithEmailAndPassword } from '@angular/fire/auth';
import { UserService } from '../services/user.service';

@Component({
  selector: 'app-login-page',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login-page.component.html',
  styleUrl: './login-page.component.css'
})
export class LoginPageComponent {
  loginForm: FormGroup;
  errorMessage: string | null = null;
  isLoading: boolean = false;
  
  private auth = inject(Auth);
  private userService = inject(UserService);

  constructor(private fb: FormBuilder, private router: Router) {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', Validators.required]
    });
  }

  async onSubmit() {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.errorMessage = null;
      
      const email = this.loginForm.get('email')?.value;
      const password = this.loginForm.get('password')?.value;

      try {
        // Authenticate with Firebase Authentication
        await signInWithEmailAndPassword(this.auth, email, password);
        
        // Fetch user from Firestore to get their role
        const user = await this.userService.getUserByEmail(email);
        
        if (user) {
          // Route based on role from the database
          if (user.role === 'admin' || user.role === 'manager') {
            this.router.navigate(['/admin']);
          } else if (user.role === 'pilot' || user.role === 'flight_attendant' || user.role === 'baggage_handler') {
            this.router.navigate(['/crew']);
          } else {
            this.router.navigate(['/customer']);
          }
        } else {
          // If auth succeeds but user is not in the Firestore User collection
          this.errorMessage = 'Contact your admin team to have your access granted!';
          this.auth.signOut();
        }
      } catch (error: any) {
        console.error('Login error:', error);
        
        // Provide user-friendly error messages based on Firebase Auth error codes
        if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password' || error.code === 'auth/user-not-found') {
            this.errorMessage = 'Invalid email or password.';
        } else if (error.code === 'auth/too-many-requests') {
            this.errorMessage = 'Too many failed login attempts. Please try again later.';
        } else if (error.code === 'auth/network-request-failed') {
            this.errorMessage = 'Network error. Please check your connection and try again.';
        } else {
            this.errorMessage = 'An error occurred during login. Please try again.';
        }
      } finally {
        this.isLoading = false;
      }
    } else {
      this.loginForm.markAllAsTouched();
    }
  }
}
