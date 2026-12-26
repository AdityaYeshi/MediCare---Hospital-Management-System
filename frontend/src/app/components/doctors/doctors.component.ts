import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DoctorService } from '../../core/doctor.service';
import { Doctor, DoctorStatus } from '../../models/doctor.model';

@Component({
  selector: 'app-doctors',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="animate-fade-in">
      <!-- Header -->
      <div class="d-flex flex-column flex-md-row align-items-md-center justify-content-between mb-4 gap-3">
        <div>
          <h2 class="fw-bold text-dark mb-1">Doctor Management</h2>
          <p class="text-muted mb-0">Register doctors, manage schedules, specializations, and availability</p>
        </div>
        <button class="btn btn-primary-custom d-flex align-items-center gap-2" (click)="openAddModal()">
          <i class="bi bi-person-badge-fill"></i> Add New Doctor
        </button>
      </div>

      <!-- Filter Bar -->
      <div class="card glass-card border-0 p-3 mb-4">
        <div class="row g-3 align-items-center">
          <div class="col-12 col-md-5">
            <div class="input-group">
              <span class="input-group-text bg-white border-end-0"><i class="bi bi-search text-muted"></i></span>
              <input type="text" class="form-control form-control-custom border-start-0" [(ngModel)]="searchQuery" (ngModelChange)="loadDoctors()" placeholder="Search doctor by name, phone, or code...">
            </div>
          </div>
          <div class="col-12 col-md-4">
            <select class="form-select form-select-custom" [(ngModel)]="selectedSpecialization" (ngModelChange)="loadDoctors()">
              <option value="">All Specializations</option>
              <option value="Cardiology">Cardiology</option>
              <option value="Neurology">Neurology</option>
              <option value="Orthopedics">Orthopedics</option>
              <option value="Pediatrics">Pediatrics</option>
              <option value="Dermatology">Dermatology</option>
              <option value="General Medicine">General Medicine</option>
              <option value="Gynecology">Gynecology</option>
              <option value="ENT">ENT</option>
              <option value="Oncology">Oncology</option>
            </select>
          </div>
          <div class="col-auto ms-auto text-muted small" *ngIf="doctors">
            Showing <strong>{{ doctors.length }}</strong> doctor(s)
          </div>
        </div>
      </div>

      <!-- Success Alert -->
      <div *ngIf="successMessage" class="alert alert-success alert-dismissible fade show" role="alert">
        <i class="bi bi-check-circle-fill me-2"></i> {{ successMessage }}
        <button type="button" class="btn-close" (click)="successMessage = ''"></button>
      </div>

      <!-- Doctor Cards Grid -->
      <div *ngIf="loading" class="text-center py-5">
        <div class="spinner-border text-primary" role="status"></div>
        <p class="mt-2 text-muted">Loading doctors...</p>
      </div>

      <div *ngIf="!loading" class="row g-3">
        <div class="col-12 col-md-6 col-lg-4" *ngFor="let doc of doctors">
          <div class="card glass-card border-0 h-100 p-4">
            <div class="d-flex align-items-start justify-content-between mb-3">
              <div class="d-flex align-items-center gap-3">
                <div class="bg-primary-subtle text-primary rounded-circle d-flex align-items-center justify-content-center fw-bold fs-4" style="width: 50px; height: 50px;">
                  {{ doc.name.charAt(0) }}
                </div>
                <div>
                  <h5 class="fw-bold mb-0 text-dark">{{ doc.name }}</h5>
                  <span class="badge bg-primary-subtle text-primary border border-primary-subtle me-1">{{ doc.specialization }}</span>
                  <span class="badge bg-light text-muted border">{{ doc.doctorCode }}</span>
                </div>
              </div>
              <span [ngClass]="doc.status === 'ACTIVE' ? 'badge-status-active' : 'badge-status-inactive'" class="badge-status">
                {{ doc.status }}
              </span>
            </div>

            <div class="small text-secondary mb-3">
              <div class="mb-1"><i class="bi bi-award text-muted me-2"></i> {{ doc.qualification || 'MBBS' }} ({{ doc.experienceYears || 0 }} yrs exp)</div>
              <div class="mb-1"><i class="bi bi-telephone text-muted me-2"></i> {{ doc.phone }}</div>
              <div class="mb-1"><i class="bi bi-calendar-week text-muted me-2"></i> {{ doc.availableDays }}</div>
              <div class="mb-1"><i class="bi bi-clock text-muted me-2"></i> {{ doc.availableTimeSlots }}</div>
              <div class="mb-1"><i class="bi bi-door-open text-muted me-2"></i> {{ doc.roomNumber || 'Room N/A' }}</div>
              <div><i class="bi bi-currency-dollar text-muted me-2"></i> Fee: <strong>₹{{ doc.consultationFee || 0 }}</strong></div>
            </div>

            <div class="mt-auto pt-3 border-top d-flex align-items-center justify-content-between">
              <button class="btn btn-sm btn-outline-secondary rounded-pill px-3" (click)="toggleStatus(doc)">
                <i class="bi bi-power me-1"></i> {{ doc.status === 'ACTIVE' ? 'Deactivate' : 'Activate' }}
              </button>
              <div class="btn-group btn-group-sm">
                <button class="btn btn-outline-primary" (click)="openEditModal(doc)"><i class="bi bi-pencil"></i> Edit</button>
                <button class="btn btn-outline-danger" (click)="deleteDoctor(doc)"><i class="bi bi-trash"></i></button>
              </div>
            </div>
          </div>
        </div>

        <div *ngIf="doctors.length === 0" class="col-12 text-center py-5 text-muted">
          <i class="bi bi-person-x fs-1 d-block mb-2 text-secondary"></i>
          No doctors found for the selected specialization/search query.
        </div>
      </div>

      <!-- Add / Edit Doctor Modal -->
      <div class="modal fade show d-block" *ngIf="showModal" style="background: rgba(15,23,42,0.5);">
        <div class="modal-dialog modal-dialog-centered modal-lg">
          <div class="modal-content border-0 shadow-lg rounded-4">
            <div class="modal-header border-bottom px-4 py-3">
              <h5 class="modal-title fw-bold text-dark">
                <i class="bi bi-person-badge-fill text-primary me-2"></i> {{ isEditMode ? 'Edit Doctor Profile' : 'Register New Doctor' }}
              </h5>
              <button type="button" class="btn-close" (click)="closeModal()"></button>
            </div>
            <div class="modal-body p-4">
              <form [formGroup]="doctorForm" (ngSubmit)="saveDoctor()">
                <div class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Doctor Name <span class="text-danger">*</span></label>
                    <input type="text" class="form-control form-control-custom" formControlName="name" placeholder="e.g. Dr. Priya">
                    <div *ngIf="submitted && f['name'].errors" class="text-danger small mt-1">Doctor name is required</div>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Specialization <span class="text-danger">*</span></label>
                    <select class="form-select form-select-custom" formControlName="specialization">
                      <option value="Cardiology">Cardiology</option>
                      <option value="Neurology">Neurology</option>
                      <option value="Orthopedics">Orthopedics</option>
                      <option value="Pediatrics">Pediatrics</option>
                      <option value="Dermatology">Dermatology</option>
                      <option value="General Medicine">General Medicine</option>
                      <option value="Gynecology">Gynecology</option>
                      <option value="ENT">ENT</option>
                      <option value="Oncology">Oncology</option>
                    </select>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Qualification</label>
                    <input type="text" class="form-control form-control-custom" formControlName="qualification" placeholder="e.g. MBBS, MD (Cardiology)">
                  </div>

                  <div class="col-md-3">
                    <label class="form-label fw-semibold">Experience (Yrs)</label>
                    <input type="number" class="form-control form-control-custom" formControlName="experienceYears" placeholder="e.g. 10">
                  </div>

                  <div class="col-md-3">
                    <label class="form-label fw-semibold">Fee (₹)</label>
                    <input type="number" class="form-control form-control-custom" formControlName="consultationFee" placeholder="e.g. 800">
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Phone Number <span class="text-danger">*</span></label>
                    <input type="text" class="form-control form-control-custom" formControlName="phone" placeholder="e.g. 9876543211">
                    <div *ngIf="submitted && f['phone'].errors" class="text-danger small mt-1">Valid phone is required</div>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Email Address</label>
                    <input type="email" class="form-control form-control-custom" formControlName="email" placeholder="e.g. priya@hospital.com">
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Available Days <span class="text-danger">*</span></label>
                    <input type="text" class="form-control form-control-custom" formControlName="availableDays" placeholder="e.g. Monday–Friday">
                    <div *ngIf="submitted && f['availableDays'].errors" class="text-danger small mt-1">Available days required</div>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Time Slots <span class="text-danger">*</span></label>
                    <input type="text" class="form-control form-control-custom" formControlName="availableTimeSlots" placeholder="e.g. 09:00 AM - 01:00 PM">
                    <div *ngIf="submitted && f['availableTimeSlots'].errors" class="text-danger small mt-1">Time slots required</div>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Room / Cabin Number</label>
                    <input type="text" class="form-control form-control-custom" formControlName="roomNumber" placeholder="e.g. Room 101">
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Status</label>
                    <select class="form-select form-select-custom" formControlName="status">
                      <option value="ACTIVE">Active</option>
                      <option value="INACTIVE">Inactive</option>
                      <option value="ON_LEAVE">On Leave</option>
                    </select>
                  </div>
                </div>

                <div class="modal-footer border-top px-0 pb-0 pt-3 mt-4">
                  <button type="button" class="btn btn-light rounded-3 px-4" (click)="closeModal()">Cancel</button>
                  <button type="submit" class="btn btn-primary-custom px-4" [disabled]="saving">
                    <span *ngIf="saving" class="spinner-border spinner-border-sm me-1"></span>
                    {{ isEditMode ? 'Update Doctor' : 'Save Doctor' }}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class DoctorsComponent implements OnInit {
  doctors: Doctor[] = [];
  searchQuery = '';
  selectedSpecialization = '';
  loading = false;
  showModal = false;
  isEditMode = false;
  doctorForm: FormGroup;
  submitted = false;
  saving = false;
  successMessage = '';

  constructor(private doctorService: DoctorService, private fb: FormBuilder) {
    this.doctorForm = this.fb.group({
      id: [null],
      name: ['', [Validators.required, Validators.minLength(2)]],
      specialization: ['Cardiology', Validators.required],
      qualification: [''],
      experienceYears: [0],
      phone: ['', [Validators.required, Validators.pattern('^[0-9]{10,15}$')]],
      email: ['', Validators.email],
      consultationFee: [500],
      availableDays: ['Monday–Friday', Validators.required],
      availableTimeSlots: ['09:00 AM - 01:00 PM', Validators.required],
      roomNumber: ['Room 101'],
      status: ['ACTIVE']
    });
  }

  ngOnInit(): void {
    this.loadDoctors();
  }

  get f() { return this.doctorForm.controls; }

  loadDoctors(): void {
    this.loading = true;
    this.doctorService.getAllDoctors(this.selectedSpecialization, this.searchQuery).subscribe({
      next: (res) => {
        if (res.success) {
          this.doctors = res.data;
        }
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  openAddModal(): void {
    this.isEditMode = false;
    this.submitted = false;
    this.doctorForm.reset({
      specialization: 'Cardiology',
      availableDays: 'Monday–Friday',
      availableTimeSlots: '09:00 AM - 01:00 PM',
      status: 'ACTIVE',
      consultationFee: 500,
      experienceYears: 5
    });
    this.showModal = true;
  }

  openEditModal(doctor: Doctor): void {
    this.isEditMode = true;
    this.submitted = false;
    this.doctorForm.patchValue(doctor);
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  saveDoctor(): void {
    this.submitted = true;
    if (this.doctorForm.invalid) return;

    this.saving = true;
    const docData = this.doctorForm.value;

    if (this.isEditMode) {
      this.doctorService.updateDoctor(docData.id, docData).subscribe({
        next: () => {
          this.saving = false;
          this.closeModal();
          this.successMessage = 'Doctor profile updated!';
          this.loadDoctors();
        },
        error: (err) => {
          this.saving = false;
          alert(err.error?.message || 'Error updating doctor');
        }
      });
    } else {
      this.doctorService.createDoctor(docData).subscribe({
        next: (res) => {
          this.saving = false;
          this.closeModal();
          this.successMessage = `Doctor ${res.data.name} (${res.data.doctorCode}) registered successfully!`;
          this.loadDoctors();
        },
        error: (err) => {
          this.saving = false;
          alert(err.error?.message || 'Error registering doctor');
        }
      });
    }
  }

  toggleStatus(doc: Doctor): void {
    const newStatus: DoctorStatus = doc.status === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
    this.doctorService.updateDoctorStatus(doc.id!, newStatus).subscribe({
      next: () => {
        this.successMessage = `Doctor status updated to ${newStatus}`;
        this.loadDoctors();
      },
      error: (err) => alert(err.error?.message || 'Error updating status')
    });
  }

  deleteDoctor(doc: Doctor): void {
    if (confirm(`Delete doctor "${doc.name}" (${doc.doctorCode})?`)) {
      this.doctorService.deleteDoctor(doc.id!).subscribe({
        next: () => {
          this.successMessage = 'Doctor deleted successfully!';
          this.loadDoctors();
        },
        error: (err) => alert(err.error?.message || 'Error deleting doctor')
      });
    }
  }
}
