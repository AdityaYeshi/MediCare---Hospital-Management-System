import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DashboardService } from '../../core/dashboard.service';
import { DashboardStats } from '../../models/dashboard-stats.model';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="animate-fade-in">
      <!-- Page Header -->
      <div class="d-flex flex-column flex-md-row align-items-md-center justify-content-between mb-4 gap-3">
        <div>
          <h2 class="fw-bold text-dark mb-1">Hospital Overview Dashboard</h2>
          <p class="text-muted mb-0">Real-time statistics & operations management</p>
        </div>
        <div class="d-flex align-items-center gap-2">
          <a routerLink="/appointments" class="btn btn-primary-custom d-flex align-items-center gap-2">
            <i class="bi bi-calendar-plus"></i> Book Appointment
          </a>
          <a routerLink="/patients" class="btn btn-outline-primary rounded-3 d-flex align-items-center gap-2">
            <i class="bi bi-person-plus"></i> Register Patient
          </a>
        </div>
      </div>

      <!-- Loading State -->
      <div *ngIf="loading" class="text-center py-5">
        <div class="spinner-border text-primary" role="status">
          <span class="visually-hidden">Loading...</span>
        </div>
        <p class="mt-2 text-muted">Fetching hospital statistics...</p>
      </div>

      <!-- KPI Stat Cards -->
      <div *ngIf="!loading && stats" class="row g-3 mb-4">
        <!-- Total Patients -->
        <div class="col-12 col-sm-6 col-xl">
          <div class="card-stat stat-primary">
            <div class="d-flex align-items-center justify-content-between">
              <div>
                <div class="text-white-50 text-uppercase fw-bold fs-7 mb-1">Total Patients</div>
                <div class="fs-2 fw-extrabold">{{ stats.totalPatients }}</div>
              </div>
              <div class="stat-icon">
                <i class="bi bi-people-fill"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- Total Doctors -->
        <div class="col-12 col-sm-6 col-xl">
          <div class="card-stat stat-success">
            <div class="d-flex align-items-center justify-content-between">
              <div>
                <div class="text-white-50 text-uppercase fw-bold fs-7 mb-1">Active Doctors</div>
                <div class="fs-2 fw-extrabold">{{ stats.totalDoctors }}</div>
              </div>
              <div class="stat-icon">
                <i class="bi bi-person-badge-fill"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- Today's Appointments -->
        <div class="col-12 col-sm-6 col-xl">
          <div class="card-stat stat-info">
            <div class="d-flex align-items-center justify-content-between">
              <div>
                <div class="text-white-50 text-uppercase fw-bold fs-7 mb-1">Today's Schedule</div>
                <div class="fs-2 fw-extrabold">{{ stats.todayAppointments }}</div>
              </div>
              <div class="stat-icon">
                <i class="bi bi-calendar-event-fill"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- Pending Appointments -->
        <div class="col-12 col-sm-6 col-xl">
          <div class="card-stat stat-warning">
            <div class="d-flex align-items-center justify-content-between">
              <div>
                <div class="text-white-50 text-uppercase fw-bold fs-7 mb-1">Pending</div>
                <div class="fs-2 fw-extrabold">{{ stats.pendingAppointments }}</div>
              </div>
              <div class="stat-icon">
                <i class="bi bi-clock-history"></i>
              </div>
            </div>
          </div>
        </div>

        <!-- Completed Appointments -->
        <div class="col-12 col-sm-6 col-xl">
          <div class="card-stat stat-danger">
            <div class="d-flex align-items-center justify-content-between">
              <div>
                <div class="text-white-50 text-uppercase fw-bold fs-7 mb-1">Completed</div>
                <div class="fs-2 fw-extrabold">{{ stats.completedAppointments }}</div>
              </div>
              <div class="stat-icon">
                <i class="bi bi-check-circle-fill"></i>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Recent Appointments Schedule Section -->
      <div *ngIf="!loading && stats" class="custom-table-container p-4">
        <div class="d-flex align-items-center justify-content-between mb-3">
          <h5 class="fw-bold mb-0 text-dark"><i class="bi bi-list-stars text-primary me-2"></i>Recent Appointments Activity</h5>
          <a routerLink="/appointments" class="text-decoration-none fw-semibold text-primary">View All <i class="bi bi-arrow-right"></i></a>
        </div>

        <div class="table-responsive">
          <table class="table table-custom">
            <thead>
              <tr>
                <th>Appt No.</th>
                <th>Patient</th>
                <th>Doctor</th>
                <th>Specialization</th>
                <th>Date & Time</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let appt of stats.recentAppointments">
                <td class="fw-bold text-primary">{{ appt.appointmentNumber }}</td>
                <td>
                  <div class="fw-semibold">{{ appt.patientName }}</div>
                  <small class="text-muted">{{ appt.patientPhone }}</small>
                </td>
                <td class="fw-semibold">{{ appt.doctorName }}</td>
                <td><span class="badge bg-light text-dark border">{{ appt.doctorSpecialization }}</span></td>
                <td>
                  <div>{{ appt.appointmentDate }}</div>
                  <small class="text-muted">{{ appt.appointmentTime }}</small>
                </td>
                <td>
                  <span [ngClass]="{
                    'badge-status-scheduled': appt.status === 'SCHEDULED',
                    'badge-status-completed': appt.status === 'COMPLETED',
                    'badge-status-cancelled': appt.status === 'CANCELLED',
                    'badge-status-rescheduled': appt.status === 'RESCHEDULED'
                  }" class="badge-status">
                    <i class="bi bi-circle-fill" style="font-size: 0.4rem;"></i> {{ appt.status }}
                  </span>
                </td>
              </tr>
              <tr *ngIf="!stats.recentAppointments || stats.recentAppointments.length === 0">
                <td colspan="6" class="text-center py-4 text-muted">No appointments found.</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `
})
export class DashboardComponent implements OnInit {
  stats: DashboardStats | null = null;
  loading = true;

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.loadStats();
  }

  loadStats(): void {
    this.loading = true;
    this.dashboardService.getStats().subscribe({
      next: (res) => {
        if (res.success) {
          this.stats = res.data;
        }
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }
}
