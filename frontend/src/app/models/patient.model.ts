export type Gender = 'MALE' | 'FEMALE' | 'OTHER';

export interface Patient {
  id?: number;
  patientCode?: string;
  name: string;
  age: number;
  gender: Gender;
  phone: string;
  email?: string;
  address: string;
  bloodGroup?: string;
  emergencyContact?: string;
  medicalHistory?: string;
  createdAt?: string;
  updatedAt?: string;
}
