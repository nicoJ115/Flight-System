import { Component, inject } from "@angular/core";
import { CommonModule } from "@angular/common";
import {
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from "@angular/forms";
import { Router } from "@angular/router";
import {
  Auth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
} from "@angular/fire/auth";
import { User } from "../models";
import { UserService } from "../services/user.service";

@Component({
  selector: "app-login-page",
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: "./login-page.component.html",
  styleUrl: "./login-page.component.css",
})
export class LoginPageComponent {
  loginForm: FormGroup;
  signupForm: FormGroup;
  forgotPasswordForm: FormGroup;
  isSignupMode: boolean = false;
  isForgotPasswordMode: boolean = false;
  errorMessage: string | null = null;
  successMessage: string | null = null;
  isLoading: boolean = false;

  private auth = inject(Auth);
  private userService = inject(UserService);

  constructor(
    private fb: FormBuilder,
    private router: Router,
  ) {
    this.loginForm = this.fb.group({
      email: ["", [Validators.required, Validators.email]],
      password: ["", Validators.required],
    });

    this.signupForm = this.fb.group(
      {
        firstName: ["", Validators.required],
        lastName: ["", Validators.required],
        phone: ["", Validators.required],
        email: ["", [Validators.required, Validators.email]],
        password: ["", [Validators.required, Validators.minLength(6)]],
        confirmPassword: ["", Validators.required],
      },
      { validators: this.passwordMatchValidator },
    );

    this.forgotPasswordForm = this.fb.group({
      email: ["", [Validators.required, Validators.email]],
    });
  }

  private saveUserToLocalStorage(user: User): void {
    localStorage.setItem("currentUser", JSON.stringify(user));
  }

  passwordMatchValidator(g: FormGroup) {
    return g.get("password")?.value === g.get("confirmPassword")?.value
      ? null
      : { mismatch: true };
  }

  toggleMode() {
    this.isSignupMode = !this.isSignupMode;
    this.isForgotPasswordMode = false;
    this.errorMessage = null;
    this.successMessage = null;
    this.loginForm.reset();
    this.signupForm.reset();
  }

  toggleForgotPasswordMode() {
    this.isForgotPasswordMode = true;
    this.isSignupMode = false;
    this.errorMessage = null;
    this.successMessage = null;
    this.forgotPasswordForm.reset();
  }

  toggleLoginMode() {
    this.isForgotPasswordMode = false;
    this.isSignupMode = false;
    this.errorMessage = null;
    this.successMessage = null;
    this.loginForm.reset();
  }

  async onSubmit() {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.errorMessage = null;
      this.successMessage = null;

      const email = this.loginForm.get("email")?.value;
      const password = this.loginForm.get("password")?.value;

      try {
        // Authenticate with Firebase Authentication
        const authResult = await signInWithEmailAndPassword(this.auth, email, password);

        // Fetch user from Firestore to get their role
        const user = await this.userService.getById(authResult.user.uid);

        if (user) {
          // Route based on role from the database
          this.saveUserToLocalStorage(user);
          if (user.role === "admin" || user.role === "manager") {
            this.router.navigate(["/admin"]);
          } else if (
            user.role === "pilot" ||
            user.role === "flight_attendant" ||
            user.role === "baggage_handler"
          ) {
            this.router.navigate(["/crew"]);
          } else {
            this.router.navigate(["/customer"]);
          }
        } else {
          // If auth succeeds but user is not in the Firestore User collection
          this.errorMessage =
            "Contact your admin team to have your access granted!";
          this.auth.signOut();
        }
      } catch (error: any) {
        console.error("Login error:", error);

        // Provide user-friendly error messages based on Firebase Auth error codes
        if (
          error.code === "auth/invalid-credential" ||
          error.code === "auth/wrong-password" ||
          error.code === "auth/user-not-found"
        ) {
          this.errorMessage = "Invalid email or password.";
        } else if (error.code === "auth/too-many-requests") {
          this.errorMessage =
            "Too many failed login attempts. Please try again later.";
        } else if (error.code === "auth/network-request-failed") {
          this.errorMessage =
            "Network error. Please check your connection and try again.";
        } else {
          this.errorMessage =
            "An error occurred during login. Please try again.";
        }
      } finally {
        this.isLoading = false;
      }
    } else {
      this.loginForm.markAllAsTouched();
    }
  }

  async onSignupSubmit() {
    if (this.signupForm.valid) {
      this.isLoading = true;
      this.errorMessage = null;
      this.successMessage = null;

      const email = this.signupForm.get("email")?.value;
      const password = this.signupForm.get("password")?.value;
      const firstName = this.signupForm.get("firstName")?.value;
      const lastName = this.signupForm.get("lastName")?.value;
      const phone = this.signupForm.get("phone")?.value;

      try {
        // Create user with Firebase Auth
        const authResult = await createUserWithEmailAndPassword(
          this.auth,
          email,
          password,
        );

        // Create User entry in Firestore
        const newUser: User = {
          id: authResult.user.uid,
          email: email,
          role: "customer",
          firstName: firstName,
          lastName: lastName,
          phone: phone,
          milePoints: 0,
          createdAt: new Date(),
        };
        await this.userService.create(newUser);
        this.saveUserToLocalStorage(newUser);

        await this.router.navigate(["/customer"]);
      } catch (error: any) {
        console.error("Signup error:", error);

        if (error.code === "auth/email-already-in-use") {
          this.errorMessage =
            "This email is already registered. Please login instead.";
        } else if (error.code === "auth/invalid-email") {
          this.errorMessage = "Invalid email address.";
        } else if (error.code === "auth/weak-password") {
          this.errorMessage =
            "Password is too weak. It should be at least 6 characters.";
        } else {
          this.errorMessage =
            "An error occurred during signup. Please try again.";
        }
      } finally {
        this.isLoading = false;
      }
    } else {
      this.signupForm.markAllAsTouched();
    }
  }

  async onForgotPasswordSubmit() {
    if (this.forgotPasswordForm.valid) {
      this.isLoading = true;
      this.errorMessage = null;
      this.successMessage = null;

      const email = this.forgotPasswordForm.get("email")?.value;

      try {
        await sendPasswordResetEmail(this.auth, email);
        this.successMessage =
          "Password reset email sent! Please check your inbox.";
        this.forgotPasswordForm.reset();
      } catch (error: any) {
        console.error("Password reset error:", error);
        if (error.code === "auth/user-not-found") {
          this.errorMessage = "No user found with this email address.";
        } else if (error.code === "auth/invalid-email") {
          this.errorMessage = "Invalid email address.";
        } else {
          this.errorMessage =
            "Failed to send password reset email. Please try again.";
        }
      } finally {
        this.isLoading = false;
      }
    } else {
      this.forgotPasswordForm.markAllAsTouched();
    }
  }
}
