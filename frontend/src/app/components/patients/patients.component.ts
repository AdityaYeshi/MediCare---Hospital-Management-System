import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { PatientService } from '../../core/patient.service';
import { Patient } from '../../models/patient.model';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="animate-fade-in">
      <!-- Header & Search -->
      <div class="d-flex flex-column flex-md-row align-items-md-center justify-content-between mb-4 gap-3">
        <div>
          <h2 class="fw-bold text-dark mb-1">Patient Management</h2>
          <p class="text-muted mb-0">Register, search, view, edit, and delete patient records</p>
        </div>
        <button class="btn btn-primary-custom d-flex align-items-center gap-2" (click)="openAddModal()">
          <i class="bi bi-person-plus-fill"></i> Register New Patient
        </button>
      </div>

      <!-- Search & Filter Bar -->
      <div class="card glass-card border-0 p-3 mb-4">
        <div class="row g-3 align-items-center">
          <div class="col-12 col-md-6 col-lg-5">
            <div class="input-group">
              <span class="input-group-text bg-white border-end-0"><i class="bi bi-search text-muted"></i></span>
              <input type="text" class="form-control form-control-custom border-start-0" [(ngModel)]="searchQuery" (ngModelChange)="onSearch()" placeholder="Search patient by name, phone, or ID (e.g. Ravi Kumar)...">
            </div>
          </div>
          <div class="col-auto ms-auto text-muted small" *ngIf="patients">
            Showing <strong>{{ patients.length }}</strong> registered patient(s)
          </div>
        </div>
      </div>

      <!-- Success Alert -->
      <div *ngIf="successMessage" class="alert alert-success alert-dismissible fade show" role="alert">
        <i class="bi bi-check-circle-fill me-2"></i> {{ successMessage }}
        <button type="button" class="btn-close" (click)="successMessage = ''"></button>
      </div>

      <!-- Patients Table -->
      <div class="custom-table-container">
        <div *ngIf="loading" class="text-center py-5">
          <div class="spinner-border text-primary" role="status"></div>
          <p class="mt-2 text-muted">Loading patients...</p>
        </div>

        <div *ngIf="!loading" class="table-responsive">
          <table class="table table-custom">
            <thead>
              <tr>
                <th>Patient ID</th>
                <th>Full Name</th>
                <th>Age / Gender</th>
                <th>Contact Info</th>
                <th>Address</th>
                <th>Blood Group</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              <tr *ngFor="let p of patients">
                <td class="fw-bold text-primary">{{ p.patientCode }}</td>
                <td class="fw-semibold">{{ p.name }}</td>
                <td>{{ p.age }} yrs / {{ p.gender }}</td>
                <td>
                  <div><i class="bi bi-telephone text-muted me-1"></i> {{ p.phone }}</div>
                  <small *ngIf="p.email" class="text-muted"><i class="bi bi-envelope me-1"></i> {{ p.email }}</small>
                </td>
                <td>{{ p.address }}</td>
                <td><span class="badge bg-danger-subtle text-danger border border-danger-subtle fw-bold">{{ p.bloodGroup || 'N/A' }}</span></td>
                <td class="text-end">
                  <div class="btn-group btn-group-sm">
                    <button class="btn btn-outline-info" (click)="viewPatient(p)" title="View Details"><i class="bi bi-eye"></i></button>
                    <button class="btn btn-outline-primary" (click)="openEditModal(p)" title="Edit"><i class="bi bi-pencil"></i></button>
                    <button class="btn btn-outline-danger" (click)="deletePatient(p)" title="Delete"><i class="bi bi-trash"></i></button>
                  </div>
                </td>
              </tr>
              <tr *ngIf="patients.length === 0">
                <td colspan="7" class="text-center py-5 text-muted">
                  <i class="bi bi-inbox fs-1 d-block mb-2 text-secondary"></i>
                  No patients found matching your search criteria.
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Add / Edit Patient Modal -->
      <div class="modal fade show d-block tab-modal-backdrop" *ngIf="showModal" style="background: rgba(15,23,42,0.5);">
        <div class="modal-dialog modal-dialog-centered modal-lg">
          <div class="modal-content border-0 shadow-lg rounded-4">
            <div class="modal-header border-bottom px-4 py-3">
              <h5 class="modal-title fw-bold text-dark">
                <i class="bi bi-person-fill-add text-primary me-2"></i> {{ isEditMode ? 'Edit Patient Details' : 'Register New Patient' }}
              </h5>
              <button type="button" class="btn-close" (click)="closeModal()"></button>
            </div>
            <div class="modal-body p-4">
              <form [formGroup]="patientForm" (ngSubmit)="savePatient()">
                <div class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Full Name <span class="text-danger">*</span></label>
                    <input type="text" class="form-control form-control-custom" formControlName="name" placeholder="e.g. Ravi Kumar">
                    <div *ngIf="submitted && f['name'].errors" class="text-danger small mt-1">Name is required (min 2 chars)</div>
                  </div>

                  <div class="col-md-3">
                    <label class="form-label fw-semibold">Age <span class="text-danger">*</span></label>
                    <input type="number" class="form-control form-control-custom" formControlName="age" placeholder="e.g. 25">
                    <div *ngIf="submitted && f['age'].errors" class="text-danger small mt-1">Valid age is required</div>
                  </div>

                  <div class="col-md-3">
                    <label class="form-label fw-semibold">Gender <span class="text-danger">*</span></label>
                    <select class="form-select form-select-custom" formControlName="gender">
                      <option value="MALE">Male</option>
                      <option value="FEMALE">Female</option>
                      <option value="OTHER">Other</option>
                    </select>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Phone Number <span class="text-danger">*</span></label>
                    <input type="text" class="form-control form-control-custom" formControlName="phone" placeholder="e.g. 9876543210">
                    <div *ngIf="submitted && f['phone'].errors" class="text-danger small mt-1">10-15 digit phone required</div>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Email Address</label>
                    <input type="email" class="form-control form-control-custom" formControlName="email" placeholder="e.g. ravi@example.com">
                  </div>

                  <div class="col-md-8">
                    <label class="form-label fw-semibold">Address <span class="text-danger">*</span></label>
                    <input type="text" class="form-control form-control-custom" formControlName="address" placeholder="e.g. Hyderabad">
                    <div *ngIf="submitted && f['address'].errors" class="text-danger small mt-1">Address is required</div>
                  </div>

                  <div class="col-md-4">
                    <label class="form-label fw-semibold">Blood Group</label>
                    <select class="form-select form-select-custom" formControlName="bloodGroup">
                      <option value="">Select</option>
                      <option value="A+">A+</option>
                      <option value="A-">A-</option>
                      <option value="B+">B+</option>
                      <option value="B-">B-</option>
                      <option value="O+">O+</option>
                      <option value="O-">O-</option>
                      <option value="AB+">AB+</option>
                      <option value="AB-">AB-</option>
                    </select>
                  </div>

                  <div class="col-md-12">
                    <label class="form-label fw-semibold">Emergency Contact</label>
                    <input type="text" class="form-control form-control-custom" formControlName="emergencyContact" placeholder="e.g. Relative Phone Number">
                  </div>

                  <div class="col-md-12">
                    <label class="form-label fw-semibold">Medical History Summary</label>
                    <textarea class="form-control form-control-custom" formControlName="medicalHistory" rows="2" placeholder="Prior surgeries, allergies, chronic conditions..."></textarea>
                  </div>
                </div>

                <div class="modal-footer border-top px-0 pb-0 pt-3 mt-4">
                  <button type="button" class="btn btn-light rounded-3 px-4" (click)="closeModal()">Cancel</button>
                  <button type="submit" class="btn btn-primary-custom px-4" [disabled]="saving">
                    <span *ngIf="saving" class="spinner-border spinner-border-sm me-1"></span>
                    {{ isEditMode ? 'Update Patient' : 'Save Patient' }}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      <!-- View Patient Detail Modal -->
      <div class="modal fade show d-block" *ngIf="selectedPatient" style="background: rgba(15,23,42,0.5);">
        <div class="modal-dialog modal-dialog-centered modal-lg">
          <div class="modal-content border-0 shadow-lg rounded-4">
            <div class="modal-header border-bottom px-4 py-3 bg-light rounded-top-4">
              <div>
                <h5 class="modal-title fw-bold text-dark mb-0">{{ selectedPatient.name }}</h5>
                <span class="badge bg-primary mt-1">{{ selectedPatient.patientCode }}</span>
              </div>
              <button type="button" class="btn-close" (click)="selectedPatient = null"></button>
            </div>
            <div class="modal-body p-4">
              <div class="row g-3">
                <div class="col-sm-6"><strong>Age / Gender:</strong> {{ selectedPatient.age }} yrs / {{ selectedPatient.gender }}</div>
                <div class="col-sm-6"><strong>Phone:</strong> {{ selectedPatient.phone }}</div>
                <div class="col-sm-6"><strong>Email:</strong> {{ selectedPatient.email || 'N/A' }}</div>
                <div class="col-sm-6"><strong>Blood Group:</strong> {{ selectedPatient.bloodGroup || 'N/A' }}</div>
                <div class="col-sm-12"><strong>Address:</strong> {{ selectedPatient.address }}</div>
                <div class="col-sm-12"><strong>Emergency Contact:</strong> {{ selectedPatient.emergencyContact || 'N/A' }}</div>
                <div class="col-sm-12 border-top pt-3 mt-2">
                  <h6 class="fw-bold text-primary"><i class="bi bi-file-medical me-1"></i> Medical History Summary</h6>
                  <p class="bg-light p-3 rounded-3 text-secondary mb-0">{{ selectedPatient.medicalHistory || 'No prior medical history logged.' }}</p>
                </div>
              </div>
            </div>
            <div class="modal-footer border-top px-4 py-2">
              <button type="button" class="btn btn-secondary rounded-3" (click)="selectedPatient = null">Close</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class PatientsComponent implements OnInit {
  patients: Patient[] = [];
  searchQuery = '';
  loading = false;
  showModal = false;
  isEditMode = false;
  selectedPatient: Patient | null = null;
  patientForm: FormGroup;
  submitted = false;
  saving = false;
  successMessage = '';

  constructor(private patientService: PatientService, private fb: FormBuilder) {
    this.patientForm = this.fb.group({
      id: [null],
      name: ['', [Validators.required, Validators.minLength(2)]],
      age: ['', [Validators.required, Validators.min(0)]],
      gender: ['MALE', Validators.required],
      phone: ['', [Validators.required, Validators.pattern('^[0-9]{10,15}$')]],
      email: ['', Validators.email],
      address: ['', Validators.required],
      bloodGroup: [''],
      emergencyContact: [''],
      medicalHistory: ['']
    });
  }

  ngOnInit(): void {
    this.loadPatients();
  }

  get f() { return this.patientForm.controls; }

  loadPatients(): void {
    this.loading = true;
    this.patientService.getAllPatients(this.searchQuery).subscribe({
      next: (res) => {
        if (res.success) {
          this.patients = res.data;
        }
        this.loading = false;
      },
      error: () => this.loading = false
    });
  }

  onSearch(): void {
    this.loadPatients();
  }

  openAddModal(): void {
    this.isEditMode = false;
    this.submitted = false;
    this.patientForm.reset({ gender: 'MALE' });
    this.showModal = true;
  }

  openEditModal(patient: Patient): void {
    this.isEditMode = true;
    this.submitted = false;
    this.patientForm.patchValue(patient);
    this.showModal = true;
  }

  viewPatient(patient: Patient): void {
    this.selectedPatient = patient;
  }

  closeModal(): void {
    this.showModal = false;
  }

  savePatient(): void {
    this.submitted = true;
    if (this.patientForm.invalid) return;

    this.saving = true;
    const patientData = this.patientForm.value;

    if (this.isEditMode) {
      this.patientService.updatePatient(patientData.id, patientData).subscribe({
        next: (res) => {
          this.saving = false;
          this.closeModal();
          this.successMessage = 'Patient updated successfully!';
          this.loadPatients();
        },
        error: (err) => {
          this.saving = false;
          alert(err.error?.message || 'Error updating patient');
        }
      });
    } else {
      this.patientService.createPatient(patientData).subscribe({
        next: (res) => {
          this.saving = false;
          this.closeModal();
          this.successMessage = `Patient ${res.data.name} (${res.data.patientCode}) registered successfully!`;
          this.loadPatients();
        },
        error: (err) => {
          this.saving = false;
          alert(err.error?.message || 'Error registering patient');
        }
      });
    }
  }

  deletePatient(patient: Patient): void {
    if (confirm(`Are you sure you want to delete patient "${patient.name}" (${patient.patientCode})?`)) {
      this.patientService.deletePatient(patient.id!).subscribe({
        next: () => {
          this.successMessage = 'Patient deleted successfully!';
          this.loadPatients();
        },
        error: (err) => alert(err.error?.message || 'Error deleting patient')
      });
    }
  }
}
