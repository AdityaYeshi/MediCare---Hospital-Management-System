export interface MedicalRecord {
  id?: number;
  recordNumber?: string;
  patientId: number;
  patientName?: string;
  patientCode?: string;
  doctorId: number;
  doctorName?: string;
  doctorSpecialization?: string;
  visitDate?: string;
  diagnosis: string;
  symptoms?: string;
  treatment: string;
  prescription?: string;
  notes?: string;
  createdAt?: string;
}
