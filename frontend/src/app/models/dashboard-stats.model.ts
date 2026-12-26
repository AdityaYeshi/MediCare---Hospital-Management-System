import { Appointment } from './appointment.model';

export interface DashboardStats {
  totalPatients: number;
  totalDoctors: number;
  todayAppointments: number;
  pendingAppointments: number;
  completedAppointments: number;
  recentAppointments: Appointment[];
}
