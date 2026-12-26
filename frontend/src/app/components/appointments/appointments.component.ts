import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AppointmentService } from '../../core/appointment.service';
import { PatientService } from '../../core/patient.service';
import { DoctorService } from '../../core/doctor.service';
import { Appointment, AppointmentStatus } from '../../models/appointment.model';
import { Patient } from '../../models/patient.model';
import { Doctor } from '../../models/doctor.model';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="animate-fade-in">
      <!-- Header -->
      <div class="d-flex flex-column flex-md-row align-items-md-center justify-content-between mb-4 gap-3">
        <div>
          <h2 class="fw-bold text-dark mb-1">Appointment Management</h2>
          <p class="text-muted mb-0">Book, reschedule, cancel, and track patient appointments</p>
        </div>
        <button class="btn btn-primary-custom d-flex align-items-center gap-2" (click)="openBookingModal()">
          <i class="bi bi-calendar-plus-fill"></i> Book New Appointment
        </button>
      </div>

      <!-- Filter Bar -->
      <div class="card glass-card border-0 p-3 mb-4">
        <div class="row g-3 align-items-center">
          <div class="col-12 col-sm-6 col-md-3">
            <label class="form-label small fw-semibold text-muted mb-1">Filter Date</label>
            <input type="date" class="form-control form-control-custom" [(ngModel)]="filterDate" (ngModelChange)="loadAppointments()">
          </div>
          <div class="col-12 col-sm-6 col-md-3">
            <label class="form-label small fw-semibold text-muted mb-1">Filter Doctor</label>
            <select class="form-select form-select-custom" [(ngModel)]="filterDoctorId" (ngModelChange)="loadAppointments()">
              <option [ngValue]="null">All Doctors</option>
              <option *for="let doc of doctors" [ngValue]="doc.id">{{ doc.name }} ({{ doc.specialization }})</option>
            </select>
          </div>
          <div class="col-12 col-sm-6 col-md-3">
            <label class="form-label small fw-semibold text-muted mb-1">Filter Status</label>
            <select class="form-select form-select-custom" [(ngModel)]="filterStatus" (ngModelChange)="loadAppointments()">
              <option value="">All Statuses</option>
              <option value="SCHEDULED">SCHEDULED</option>
              <option value="COMPLETED">COMPLETED</option>
              <option value="RESCHEDULED">RESCHEDULED</option>
              <option value="CANCELLED">CANCELLED</option>
            </select>
          </div>
          <div class="col-12 col-sm-6 col-md-3 d-flex align-items-end">
            <button class="btn btn-outline-secondary w-100 rounded-3" (click)="clearFilters()"><i class="bi bi-x-circle me-1"></i> Clear Filters</button>
          </div>
        </div>
      </div>

      <!-- Alerts -->
      <div *ngIf="successMessage" class="alert alert-success alert-dismissible fade show" role="alert">
        <i class="bi bi-check-circle-fill me-2"></i> {{ successMessage }}
        <button type="button" class="btn-close" (click)="successMessage = ''"></button>
      </div>

      <!-- Appointments Table -->
      <div class="custom-table-container">
        <div *ngIf="loading" class="text-center py-5">
          <div class="spinner-border text-primary" role="status"></div>
          <p class="mt-2 text-muted">Loading appointments...</p>
        </div>

        <div *ngIf="!loading" class="table-responsive">
          <table class="table table-custom">
            <thead>
              <tr>
                <th>Appt No.</th>
                <th>Patient Details</th>
                <th>Assigned Doctor</th>
                <th>Date & Time</th>
                <th>Reason</th>
                <th>Status</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let appt of appointments">
                <td class="fw-bold text-primary">{{ appt.appointmentNumber }}</td>
                <td>
                  <div class="fw-semibold">{{ appt.patientName }}</div>
                  <small class="text-muted"><i class="bi bi-telephone me-1"></i>{{ appt.patientPhone }}</small>
                </td>
                <td>
                  <div class="fw-semibold">{{ appt.doctorName }}</div>
                  <small class="badge bg-light text-dark border">{{ appt.doctorSpecialization }}</small>
                </td>
                <td>
                  <div class="fw-semibold">{{ appt.appointmentDate }}</div>
                  <small class="text-muted"><i class="bi bi-clock me-1"></i>{{ appt.appointmentTime }}</small>
                </td>
                <td class="text-truncate" style="max-width: 180px;">{{ appt.reasonForVisit || 'General Visit' }}</td>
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
                <td class="text-end">
                  <div class="dropdown d-inline-block">
                    <button class="btn btn-sm btn-outline-secondary dropdown-toggle rounded-pill px-3" type="button" data-bs-toggle="dropdown">
                      Manage
                    </button>
                    <ul class="dropdown-menu dropdown-menu-end shadow border-0 rounded-3">
                      <li *ngIf="appt.status !== 'COMPLETED'"><a class="dropdown-item text-success fw-semibold" (click)="updateStatus(appt, 'COMPLETED')"><i class="bi bi-check-circle me-2"></i> Mark Completed</a></li>
                      <li *ngIf="appt.status !== 'CANCELLED'"><a class="dropdown-item" (click)="openRescheduleModal(appt)"><i class="bi bi-calendar-event me-2"></i> Reschedule</a></li>
                      <li *ngIf="appt.status !== 'CANCELLED'"><hr class="dropdown-divider"></li>
                      <li *ngIf="appt.status !== 'CANCELLED'"><a class="dropdown-item text-danger" (click)="cancelAppointment(appt)"><i class="bi bi-x-circle me-2"></i> Cancel Appointment</a></li>
                    </ul>
                  </div>
                </td>
              </tr>
              <tr *ngIf="appointments.length === 0">
                <td colspan="7" class="text-center py-5 text-muted">
                  <i class="bi bi-calendar-x fs-1 d-block mb-2 text-secondary"></i>
                  No appointments found for the applied filters.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Book Appointment Modal -->
      <div class="modal fade show d-block" *ngIf="showBookingModal" style="background: rgba(15,23,42,0.5);">
        <div class="modal-dialog modal-dialog-centered modal-lg">
          <div class="modal-content border-0 shadow-lg rounded-4">
            <div class="modal-header border-bottom px-4 py-3">
              <h5 class="modal-title fw-bold text-dark">
                <i class="bi bi-calendar-plus-fill text-primary me-2"></i> Book Patient Appointment
              </h5>
              <button type="button" class="btn-close" (click)="closeBookingModal()"></button>
            </div>
            <div class="modal-body p-4">
              <div *ngIf="conflictError" class="alert alert-danger mb-3" role="alert">
                <i class="bi bi-exclamation-octagon-fill me-2"></i> {{ conflictError }}
              </div>

              <form [formGroup]="bookingForm" (ngSubmit)="saveBooking()">
                <div class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Select Patient <span class="text-danger">*</span></label>
                    <select class="form-select form-select-custom" formControlName="patientId">
                      <option [ngValue]="null">Choose Patient...</option>
                      <option *ngFor="let p of patients" [ngValue]="p.id">{{ p.name }} ({{ p.patientCode }}) - {{ p.phone }}</option>
                    </select>
                    <div *ngIf="submittedBooking && fBooking['patientId'].errors" class="text-danger small mt-1">Please select a patient</div>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Select Doctor <span class="text-danger">*</span></label>
                    <select class="form-select form-select-custom" formControlName="doctorId">
                      <option [ngValue]="null">Choose Doctor...</option>
                      <option *ngFor="let d of doctors" [ngValue]="d.id">{{ d.name }} ({{ d.specialization }})</option>
                    </select>
                    <div *ngIf="submittedBooking && fBooking['doctorId'].errors" class="text-danger small mt-1">Please select a doctor</div>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Appointment Date <span class="text-danger">*</span></label>
                    <input type="date" class="form-control form-control-custom" formControlName="appointmentDate">
                    <div *ngIf="submittedBooking && fBooking['appointmentDate'].errors" class="text-danger small mt-1">Valid date is required</div>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Appointment Time <span class="text-danger">*</span></label>
                    <select class="form-select form-select-custom" formControlName="appointmentTime">
                      <option value="09:00 AM">09:00 AM</option>
                      <option value="10:00 AM">10:00 AM</option>
                      <option value="11:00 AM">11:00 AM</option>
                      <option value="11:30 AM">11:30 AM</option>
                      <option value="02:00 PM">02:00 PM</option>
                      <option value="03:00 PM">03:00 PM</option>
                      <option value="04:00 PM">04:00 PM</option>
                      <option value="05:00 PM">05:00 PM</option>
                    </select>
                    <div *ngIf="submittedBooking && fBooking['appointmentTime'].errors" class="text-danger small mt-1">Please select time slot</div>
                  </div>

                  <div class="col-md-12">
                    <label class="form-label fw-semibold">Reason for Visit</label>
                    <input type="text" class="form-control form-control-custom" formControlName="reasonForVisit" placeholder="e.g. Fever, Routine Checkup, Cardiac Consultation">
                  </div>

                  <div class="col-md-12">
                    <label class="form-label fw-semibold">Additional Notes</label>
                    <textarea class="form-control form-control-custom" formControlName="notes" rows="2" placeholder="Special symptoms or instructions..."></textarea>
                  </div>
                </div>

                <div class="modal-footer border-top px-0 pb-0 pt-3 mt-4">
                  <button type="button" class="btn btn-light rounded-3 px-4" (click)="closeBookingModal()">Cancel</button>
                  <button type="submit" class="btn btn-primary-custom px-4" [disabled]="saving">
                    <span *ngIf="saving" class="spinner-border spinner-border-sm me-1"></span> Confirm Booking
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      <!-- Reschedule Modal -->
      <div class="modal fade show d-block" *ngIf="rescheduleAppt" style="background: rgba(15,23,42,0.5);">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content border-0 shadow-lg rounded-4">
            <div class="modal-header border-bottom px-4 py-3">
              <h5 class="modal-title fw-bold text-dark"><i class="bi bi-arrow-repeat text-primary me-2"></i> Reschedule Appointment</h5>
              <button type="button" class="btn-close" (click)="rescheduleAppt = null"></button>
            </div>
            <div class="modal-body p-4">
              <div class="mb-3 bg-light p-3 rounded-3 text-secondary small">
                <div><strong>Appointment:</strong> {{ rescheduleAppt.appointmentNumber }}</div>
                <div><strong>Patient:</strong> {{ rescheduleAppt.patientName }}</div>
                <div><strong>Doctor:</strong> {{ rescheduleAppt.doctorName }}</div>
              </div>

              <div class="mb-3">
                <label class="form-label fw-semibold">New Date</label>
                <input type="date" class="form-control form-control-custom" [(ngModel)]="rescheduleDate">
              </div>

              <div class="mb-3">
                <label class="form-label fw-semibold">New Time Slot</label>
                <select class="form-select form-select-custom" [(ngModel)]="rescheduleTime">
                  <option value="09:00 AM">09:00 AM</option>
                  <option value="10:00 AM">10:00 AM</option>
                  <option value="11:00 AM">11:00 AM</option>
                  <option value="02:00 PM">02:00 PM</option>
                  <option value="04:00 PM">04:00 PM</option>
                </select>
              </div>

              <div class="mb-3">
                <label class="form-label fw-semibold">Reason for Rescheduling</label>
                <input type="text" class="form-control form-control-custom" [(ngModel)]="rescheduleReason" placeholder="e.g. Patient requested time change">
              </div>
            </div>
            <div class="modal-footer border-top px-4 py-3">
              <button type="button" class="btn btn-light rounded-3" (click)="rescheduleAppt = null">Cancel</button>
              <button type="button" class="btn btn-primary-custom" (click)="confirmReschedule()">Save Reschedule</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class AppointmentsComponent implements OnInit {
  appointments: Appointment[] = [];
  patients: Patient[] = [];
  doctors: Doctor[] = [];

  filterDate = '';
  filterDoctorId: number | null = null;
  filterStatus = '';

  loading = false;
  showBookingModal = false;
  bookingForm: FormGroup;
  submittedBooking = false;
  saving = false;
  conflictError = '';
  successMessage = '';

  rescheduleAppt: Appointment | null = null;
  rescheduleDate = '';
  rescheduleTime = '10:00 AM';
  rescheduleReason = '';

  constructor(
    private appointmentService: AppointmentService,
    private patientService: PatientService,
    private doctorService: DoctorService,
    private fb: FormBuilder
  ) {
    const today = new Date().toISOString().split('T')[0];
    this.bookingForm = this.fb.group({
      patientId: [null, Validators.required],
      doctorId: [null, Validators.required],
      appointmentDate: [today, Validators.required],
      appointmentTime: ['10:00 AM', Validators.required],
      reasonForVisit: [''],
      notes: ['']
    });
  }

  ngOnInit(): void {
    this.loadAppointments();
    this.loadDropdownData();
  }

  get fBooking() { return this.bookingForm.controls; }

  loadAppointments(): void {
    this.loading = true;
    this.appointmentService.getAppointments(
      this.filterDate || undefined,
      this.filterDoctorId || undefined,
      undefined,
      (this.filterStatus as AppointmentStatus) || undefined
    ).subscribe({
      next: (res) => {
        if (res.success) {
          this.appointments = res.data;
        }
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  loadDropdownData(): void {
    this.patientService.getAllPatients().subscribe(res => {
      if (res.success) this.patients = res.data;
    });
    this.doctorService.getAllDoctors().subscribe(res => {
      if (res.success) this.doctors = res.data;
    });
  }

  clearFilters(): void {
    this.filterDate = '';
    this.filterDoctorId = null;
    this.filterStatus = '';
    this.loadAppointments();
  }

  openBookingModal(): void {
    this.conflictError = '';
    this.submittedBooking = false;
    const today = new Date().toISOString().split('T')[0];
    this.bookingForm.reset({
      patientId: null,
      doctorId: null,
      appointmentDate: today,
      appointmentTime: '10:00 AM'
    });
    this.showBookingModal = true;
  }

  closeBookingModal(): void {
    this.showBookingModal = false;
  }

  saveBooking(): void {
    this.submittedBooking = true;
    this.conflictError = '';

    if (this.bookingForm.invalid) return;

    this.saving = true;
    this.appointmentService.bookAppointment(this.bookingForm.value).subscribe({
      next: (res) => {
        this.saving = false;
        this.closeBookingModal();
        this.successMessage = `Appointment ${res.data.appointmentNumber} booked successfully!`;
        this.loadAppointments();
      },
      error: (err) => {
        this.saving = false;
        this.conflictError = err.error?.message || 'Error booking appointment. Please check availability.';
      }
    });
  }

  updateStatus(appt: Appointment, status: AppointmentStatus): void {
    this.appointmentService.updateStatus(appt.id!, status).subscribe({
      next: () => {
        this.successMessage = `Appointment ${appt.appointmentNumber} status updated to ${status}`;
        this.loadAppointments();
      },
      error: (err) => alert(err.error?.message || 'Error updating status')
    });
  }

  openRescheduleModal(appt: Appointment): void {
    this.rescheduleAppt = appt;
    this.rescheduleDate = appt.appointmentDate;
    this.rescheduleTime = appt.appointmentTime;
    this.rescheduleReason = '';
  }

  confirmReschedule(): void {
    if (!this.rescheduleAppt || !this.rescheduleDate) return;

    this.appointmentService.rescheduleAppointment(this.rescheduleAppt.id!, {
      newDate: this.rescheduleDate,
      newTime: this.rescheduleTime,
      reason: this.rescheduleReason
    }).subscribe({
      next: () => {
        this.successMessage = 'Appointment rescheduled successfully!';
        this.rescheduleAppt = null;
        this.loadAppointments();
      },
      error: (err) => alert(err.error?.message || 'Conflict detected or error rescheduling.')
    });
  }

  cancelAppointment(appt: Appointment): void {
    if (confirm(`Cancel appointment ${appt.appointmentNumber} for ${appt.patientName}?`)) {
      this.appointmentService.cancelAppointment(appt.id!).subscribe({
        next: () => {
          this.successMessage = 'Appointment cancelled successfully!';
          this.loadAppointments();
        },
        error: (err) => alert(err.error?.message || 'Error cancelling appointment')
      });
    }
  }
}
