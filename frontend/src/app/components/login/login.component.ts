import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="min-vh-100 d-flex align-items-center justify-content-center bg-light px-3" style="background: linear-gradient(135deg, #e0f2fe 0%, #f8fafc 100%);">
      <div class="card glass-card border-0 shadow-lg p-4 p-md-5" style="max-width: 440px; width: 100%;">
        <div class="text-center mb-4">
          <div class="bg-primary text-white rounded-4 d-inline-flex align-items-center justify-content-center mb-3" style="width: 60px; height: 60px;">
            <i class="bi bi-hospital fs-2"></i>
          </div>
          <h3 class="fw-bold text-dark mb-1">Welcome Back</h3>
          <p class="text-muted small">Sign in to MediCare Hospital Portal</p>
        </div>

        <div *ngIf="errorMessage" class="alert alert-danger alert-dismissible fade show text-center py-2" role="alert">
          <i class="bi bi-exclamation-triangle-fill me-1"></i> {{ errorMessage }}
        </div>

        <form [formGroup]="loginForm" (ngSubmit)="onSubmit()">
          <div class="mb-3">
            <label class="form-label fw-semibold">Username / Email</label>
            <div class="input-group">
              <span class="input-group-text bg-white border-end-0"><i class="bi bi-person text-muted"></i></span>
              <input type="text" class="form-control form-control-custom border-start-0" formControlName="username" placeholder="e.g. admin or admin@hospital.com">
            </div>
            <div *ngIf="submitted && f['username'].errors" class="text-danger small mt-1">Username is required</div>
          </div>

          <div class="mb-4">
            <label class="form-label fw-semibold">Password</label>
            <div class="input-group">
              <span class="input-group-text bg-white border-end-0"><i class="bi bi-lock text-muted"></i></span>
              <input type="password" class="form-control form-control-custom border-start-0" formControlName="password" placeholder="••••••••">
            </div>
            <div *ngIf="submitted && f['password'].errors" class="text-danger small mt-1">Password is required</div>
          </div>

          <button type="submit" class="btn btn-primary-custom w-100 py-2.5 fs-6 d-flex align-items-center justify-content-center gap-2" [disabled]="loading">
            <span *ngIf="loading" class="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
            <span>{{ loading ? 'Signing in...' : 'Sign In' }}</span>
          </button>
        </form>

        <div class="mt-4 pt-3 border-top text-center text-muted small">
          <div class="fw-bold mb-1 text-secondary">Demo Login Credentials:</div>
          <div><strong>Admin:</strong> admin / Password123!</div>
          <div><strong>Doctor:</strong> drpriya / Password123!</div>
        </div>
      </div>
    </div>
  `
})
export class LoginComponent {
  loginForm: FormGroup;
  loading = false;
  submitted = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private router: Router
  ) {
    this.loginForm = this.fb.group({
      username: ['admin', Validators.required],
      password: ['Password123!', Validators.required]
    });
  }

  get f() { return this.loginForm.controls; }

  onSubmit(): void {
    this.submitted = true;
    this.errorMessage = '';

    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;
    this.authService.login(this.f['username'].value, this.f['password'].value).subscribe({
      next: (res) => {
        this.loading = false;
        if (res.success) {
          this.router.navigate(['/dashboard']);
        } else {
          this.errorMessage = res.message || 'Login failed';
        }
      },
      error: (err) => {
        this.loading = false;
        this.errorMessage = err.error?.message || 'Invalid username or password';
      }
    });
  }
}
