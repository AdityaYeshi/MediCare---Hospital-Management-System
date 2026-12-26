export type AppointmentStatus = 'SCHEDULED' | 'COMPLETED' | 'CANCELLED' | 'RESCHEDULED';

export interface Appointment {
  id?: number;
  appointmentNumber?: string;
  patientId: number;
  patientName?: string;
  patientPhone?: string;
  doctorId: number;
  doctorName?: string;
  doctorSpecialization?: string;
  appointmentDate: string;
  appointmentTime: string;
  status?: AppointmentStatus;
  reasonForVisit?: string;
  notes?: string;
  createdAt?: string;
}

export interface RescheduleRequest {
  newDate: string;
  newTime: string;
  reason?: string;
}
