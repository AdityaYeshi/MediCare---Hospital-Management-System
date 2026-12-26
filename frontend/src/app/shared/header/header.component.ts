import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../core/auth.service';
import { User } from '../../models/user.model';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <header class="navbar navbar-expand-lg sticky-top bg-white border-bottom shadow-sm px-4 py-2">
      <div class="container-fluid p-0">
        <a class="navbar-brand d-flex align-items-center gap-2 fw-bold text-primary" routerLink="/dashboard">
          <div class="bg-primary text-white rounded-3 p-2 d-flex align-items-center justify-content-center" style="width: 38px; height: 38px;">
            <i class="bi bi-hospital fs-5"></i>
          </div>
          <span class="fs-4 tracking-tight">Medi<span class="text-dark">Care</span></span>
        </a>

        <div class="d-flex align-items-center gap-3 ms-auto" *ngIf="user">
          <div class="d-none d-md-flex align-items-center gap-2 px-3 py-1 bg-light rounded-pill border">
            <i class="bi bi-person-circle text-primary fs-5"></i>
            <div class="lh-1 text-start">
              <div class="fw-semibold fs-6">{{ user.fullName }}</div>
              <small class="text-muted text-uppercase" style="font-size: 0.7rem;">{{ user.role }}</small>
            </div>
          </div>
          <button class="btn btn-outline-danger btn-sm rounded-pill px-3 d-flex align-items-center gap-1" (click)="logout()">
            <i class="bi bi-box-arrow-right"></i>
            <span class="d-none d-sm-inline">Logout</span>
          </button>
        </div>
      </div>
    </header>
  `
})
export class HeaderComponent {
  get user(): User | null {
    return this.authService.currentUserValue;
  }

  constructor(private authService: AuthService, private router: Router) {}

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
