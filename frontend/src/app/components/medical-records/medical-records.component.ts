import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MedicalRecordService } from '../../core/medical-record.service';
import { PatientService } from '../../core/patient.service';
import { DoctorService } from '../../core/doctor.service';
import { MedicalRecord } from '../../models/medical-record.model';
import { Patient } from '../../models/patient.model';
import { Doctor } from '../../models/doctor.model';

@Component({
  selector: 'app-medical-records',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  template: `
    <div class="animate-fade-in">
      <!-- Header -->
      <div class="d-flex flex-column flex-md-row align-items-md-center justify-content-between mb-4 gap-3">
        <div>
          <h2 class="fw-bold text-dark mb-1">Medical Records & Patient History</h2>
          <p class="text-muted mb-0">Track clinical diagnoses, prescriptions, treatments, and medical history</p>
        </div>
        <button class="btn btn-primary-custom d-flex align-items-center gap-2" (click)="openAddModal()">
          <i class="bi bi-journal-plus"></i> Add Medical Record
        </button>
      </div>

      <!-- Filter Bar -->
      <div class="card glass-card border-0 p-3 mb-4">
        <div class="row g-3 align-items-center">
          <div class="col-12 col-md-5">
            <select class="form-select form-select-custom" [(ngModel)]="filterPatientId" (ngModelChange)="loadRecords()">
              <option [ngValue]="null">All Patients History</option>
              <option *ngFor="let p of patients" [ngValue]="p.id">{{ p.name }} ({{ p.patientCode }})</option>
            </select>
          </div>
          <div class="col-12 col-md-5">
            <div class="input-group">
              <span class="input-group-text bg-white border-end-0"><i class="bi bi-search text-muted"></i></span>
              <input type="text" class="form-control form-control-custom border-start-0" [(ngModel)]="searchQuery" (ngModelChange)="loadRecords()" placeholder="Search by diagnosis or patient name (e.g. Fever)...">
            </div>
          </div>
          <div class="col-auto ms-auto text-muted small" *ngIf="records">
            Showing <strong>{{ records.length }}</strong> record(s)
          </div>
        </div>
      </div>

      <!-- Alerts -->
      <div *ngIf="successMessage" class="alert alert-success alert-dismissible fade show" role="alert">
        <i class="bi bi-check-circle-fill me-2"></i> {{ successMessage }}
        <button type="button" class="btn-close" (click)="successMessage = ''"></button>
      </div>

      <!-- Timeline View -->
      <div *ngIf="loading" class="text-center py-5">
        <div class="spinner-border text-primary" role="status"></div>
        <p class="mt-2 text-muted">Loading medical records...</p>
      </div>

      <div *ngIf="!loading && records" class="row">
        <div class="col-12">
          <div class="timeline" *ngIf="records.length > 0">
            <div class="timeline-item" *ngFor="let rec of records">
              <div class="timeline-dot"></div>
              <div class="card glass-card border-0 p-4">
                <div class="d-flex flex-column flex-md-row align-items-md-center justify-content-between mb-3 border-bottom pb-2 gap-2">
                  <div>
                    <span class="badge bg-primary text-white me-2">{{ rec.recordNumber }}</span>
                    <h5 class="d-inline fw-bold text-dark me-2">{{ rec.diagnosis }}</h5>
                    <span class="badge bg-light text-dark border"><i class="bi bi-person-fill text-muted me-1"></i>{{ rec.patientName }}</span>
                  </div>
                  <div class="text-muted small">
                    <i class="bi bi-calendar3 me-1"></i> Visit Date: <strong>{{ rec.visitDate | date:'medium' }}</strong>
                  </div>
                </div>

                <div class="row g-3">
                  <div class="col-md-6" *ngIf="rec.symptoms">
                    <strong class="text-secondary small d-block mb-1">Symptoms Reported</strong>
                    <p class="mb-0 bg-light p-2.5 rounded-3 text-dark fs-6">{{ rec.symptoms }}</p>
                  </div>

                  <div class="col-md-6">
                    <strong class="text-secondary small d-block mb-1">Prescribed Treatment</strong>
                    <p class="mb-0 bg-light p-2.5 rounded-3 text-dark fs-6">{{ rec.treatment }}</p>
                  </div>

                  <div class="col-md-6" *ngIf="rec.prescription">
                    <strong class="text-secondary small d-block mb-1"><i class="bi bi-capsule me-1 text-primary"></i> Prescription</strong>
                    <p class="mb-0 bg-info-subtle p-2.5 rounded-3 text-dark fs-6 border border-info-subtle">{{ rec.prescription }}</p>
                  </div>

                  <div class="col-md-6" *ngIf="rec.notes">
                    <strong class="text-secondary small d-block mb-1">Doctor Notes & Follow-up</strong>
                    <p class="mb-0 bg-warning-subtle p-2.5 rounded-3 text-dark fs-6 border border-warning-subtle">{{ rec.notes }}</p>
                  </div>
                </div>

                <div class="mt-3 pt-2 text-end text-muted small border-top">
                  Attending Doctor: <strong>{{ rec.doctorName }}</strong> ({{ rec.doctorSpecialization }})
                  <button class="btn btn-sm btn-link text-danger ms-3" (click)="deleteRecord(rec)"><i class="bi bi-trash"></i> Delete</button>
                </div>
              </div>
            </div>
          </div>

          <div *ngIf="records.length === 0" class="text-center py-5 text-muted card glass-card border-0 p-5">
            <i class="bi bi-journal-x fs-1 d-block mb-2 text-secondary"></i>
            No medical records logged yet. Click "Add Medical Record" above to record a diagnosis.
          </div>
        </div>
      </div>

      <!-- Add Medical Record Modal -->
      <div class="modal fade show d-block" *ngIf="showModal" style="background: rgba(15,23,42,0.5);">
        <div class="modal-dialog modal-dialog-centered modal-lg">
          <div class="modal-content border-0 shadow-lg rounded-4">
            <div class="modal-header border-bottom px-4 py-3">
              <h5 class="modal-title fw-bold text-dark">
                <i class="bi bi-journal-plus text-primary me-2"></i> Add Medical Record
              </h5>
              <button type="button" class="btn-close" (click)="closeModal()"></button>
            </div>
            <div class="modal-body p-4">
              <form [formGroup]="recordForm" (ngSubmit)="saveRecord()">
                <div class="row g-3">
                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Patient <span class="text-danger">*</span></label>
                    <select class="form-select form-select-custom" formControlName="patientId">
                      <option [ngValue]="null">Select Patient...</option>
                      <option *ngFor="let p of patients" [ngValue]="p.id">{{ p.name }} ({{ p.patientCode }})</option>
                    </select>
                    <div *ngIf="submitted && f['patientId'].errors" class="text-danger small mt-1">Please select patient</div>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Attending Doctor <span class="text-danger">*</span></label>
                    <select class="form-select form-select-custom" formControlName="doctorId">
                      <option [ngValue]="null">Select Doctor...</option>
                      <option *ngFor="let d of doctors" [ngValue]="d.id">{{ d.name }} ({{ d.specialization }})</option>
                    </select>
                    <div *ngIf="submitted && f['doctorId'].errors" class="text-danger small mt-1">Please select doctor</div>
                  </div>

                  <div class="col-md-12">
                    <label class="form-label fw-semibold">Primary Diagnosis <span class="text-danger">*</span></label>
                    <input type="text" class="form-control form-control-custom" formControlName="diagnosis" placeholder="e.g. Fever, Hypertension, Acute Bronchitis">
                    <div *ngIf="submitted && f['diagnosis'].errors" class="text-danger small mt-1">Diagnosis is required</div>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Symptoms Reported</label>
                    <textarea class="form-control form-control-custom" formControlName="symptoms" rows="2" placeholder="e.g. High temperature, body ache..."></textarea>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Treatment Prescribed <span class="text-danger">*</span></label>
                    <textarea class="form-control form-control-custom" formControlName="treatment" rows="2" placeholder="e.g. Medication and rest for 5 days"></textarea>
                    <div *ngIf="submitted && f['treatment'].errors" class="text-danger small mt-1">Treatment is required</div>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Medication Prescription</label>
                    <textarea class="form-control form-control-custom" formControlName="prescription" rows="2" placeholder="e.g. Paracetamol 650mg TDS"></textarea>
                  </div>

                  <div class="col-md-6">
                    <label class="form-label fw-semibold">Notes & Follow-up Instructions</label>
                    <textarea class="form-control form-control-custom" formControlName="notes" rows="2" placeholder="e.g. Follow-up after one week"></textarea>
                  </div>
                </div>

                <div class="modal-footer border-top px-0 pb-0 pt-3 mt-4">
                  <button type="button" class="btn btn-light rounded-3 px-4" (click)="closeModal()">Cancel</button>
                  <button type="submit" class="btn btn-primary-custom px-4" [disabled]="saving">
                    <span *ngIf="saving" class="spinner-border spinner-border-sm me-1"></span> Save Record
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
export class MedicalRecordsComponent implements OnInit {
  records: MedicalRecord[] = [];
  patients: Patient[] = [];
  doctors: Doctor[] = [];

  filterPatientId: number | null = null;
  searchQuery = '';

  loading = false;
  showModal = false;
  recordForm: FormGroup;
  submitted = false;
  saving = false;
  successMessage = '';

  constructor(
    private medicalRecordService: MedicalRecordService,
    private patientService: PatientService,
    private doctorService: DoctorService,
    private fb: FormBuilder
  ) {
    this.recordForm = this.fb.group({
      patientId: [null, Validators.required],
      doctorId: [null, Validators.required],
      diagnosis: ['', Validators.required],
      symptoms: [''],
      treatment: ['', Validators.required],
      prescription: [''],
      notes: ['']
    });
  }

  ngOnInit(): void {
    this.loadRecords();
    this.loadDropdownData();
  }

  get f() { return this.recordForm.controls; }

  loadRecords(): void {
    this.loading = true;
    this.medicalRecordService.getMedicalRecords(
      this.filterPatientId || undefined,
      undefined,
      this.searchQuery || undefined
    ).subscribe({
      next: (res) => {
        if (res.success) {
          this.records = res.data;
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

  openAddModal(): void {
    this.submitted = false;
    this.recordForm.reset();
    this.showModal = true;
  }

  closeModal(): void {
    this.showModal = false;
  }

  saveRecord(): void {
    this.submitted = true;
    if (this.recordForm.invalid) return;

    this.saving = true;
    this.medicalRecordService.createRecord(this.recordForm.value).subscribe({
      next: (res) => {
        this.saving = false;
        this.closeModal();
        this.successMessage = `Medical record ${res.data.recordNumber} saved successfully!`;
        this.loadRecords();
      },
      error: (err) => {
        this.saving = false;
        alert(err.error?.message || 'Error saving medical record');
      }
    });
  }

  deleteRecord(rec: MedicalRecord): void {
    if (confirm(`Delete medical record ${rec.recordNumber}?`)) {
      this.medicalRecordService.deleteRecord(rec.id!).subscribe({
        next: () => {
          this.successMessage = 'Record deleted successfully!';
          this.loadRecords();
        },
        error: (err) => alert(err.error?.message || 'Error deleting record')
      });
    }
  }
}
