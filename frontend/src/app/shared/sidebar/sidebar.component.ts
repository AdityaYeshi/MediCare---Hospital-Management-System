import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="sidebar bg-white border-end h-100 p-3">
      <ul class="nav nav-pills flex-column gap-2">
        <li class="nav-item">
          <a class="nav-link d-flex align-items-center gap-3 px-3 py-2.5 rounded-3" routerLink="/dashboard" routerLinkActive="active">
            <i class="bi bi-grid-1x2-fill fs-5"></i>
            <span class="fw-semibold">Dashboard</span>
          </a>
        </li>
        <li class="nav-item">
          <a class="nav-link d-flex align-items-center gap-3 px-3 py-2.5 rounded-3" routerLink="/patients" routerLinkActive="active">
            <i class="bi bi-people-fill fs-5"></i>
            <span class="fw-semibold">Patient Management</span>
          </a>
        </li>
        <li class="nav-item">
          <a class="nav-link d-flex align-items-center gap-3 px-3 py-2.5 rounded-3" routerLink="/doctors" routerLinkActive="active">
            <i class="bi bi-person-badge-fill fs-5"></i>
            <span class="fw-semibold">Doctor Management</span>
          </a>
        </li>
        <li class="nav-item">
          <a class="nav-link d-flex align-items-center gap-3 px-3 py-2.5 rounded-3" routerLink="/appointments" routerLinkActive="active">
            <i class="bi bi-calendar2-check-fill fs-5"></i>
            <span class="fw-semibold">Appointments</span>
          </a>
        </li>
        <li class="nav-item">
          <a class="nav-link d-flex align-items-center gap-3 px-3 py-2.5 rounded-3" routerLink="/medical-records" routerLinkActive="active">
            <i class="bi bi-file-earmark-medical-fill fs-5"></i>
            <span class="fw-semibold">Medical Records</span>
          </a>
        </li>
      </ul>
    </nav>
  `,
  styles: [`
    .sidebar {
      min-width: 240px;
    }
    .nav-link {
      color: #64748b;
      transition: all 0.2s ease;
    }
    .nav-link:hover {
      background-color: #f1f5f9;
      color: #0284c7;
    }
    .nav-link.active {
      background-color: #0284c7;
      color: #ffffff;
      box-shadow: 0 4px 6px -1px rgba(2, 132, 199, 0.3);
    }
  `]
})
export class SidebarComponent {}
