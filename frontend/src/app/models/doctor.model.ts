export type DoctorStatus = 'ACTIVE' | 'INACTIVE' | 'ON_LEAVE';

export interface Doctor {
  id?: number;
  doctorCode?: string;
  name: string;
  specialization: string;
  qualification?: string;
  experienceYears?: number;
  phone: string;
  email?: string;
  consultationFee?: number;
  availableDays: string;
  availableTimeSlots: string;
  roomNumber?: string;
  status: DoctorStatus;
  createdAt?: string;
}
