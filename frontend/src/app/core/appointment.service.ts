import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Appointment, AppointmentStatus, RescheduleRequest } from '../models/appointment.model';
import { ApiResponse } from '../models/api-response.model';

@Injectable({
  providedIn: 'root'
})
export class AppointmentService {
  private apiUrl = 'http://localhost:8080/api/appointments';

  constructor(private http: HttpClient) {}

  getAppointments(date?: string, doctorId?: number, patientId?: number, status?: AppointmentStatus): Observable<ApiResponse<Appointment[]>> {
    let params = new HttpParams();
    if (date) params = params.set('date', date);
    if (doctorId) params = params.set('doctorId', doctorId.toString());
    if (patientId) params = params.set('patientId', patientId.toString());
    if (status) params = params.set('status', status);

    return this.http.get<ApiResponse<Appointment[]>>(this.apiUrl, { params });
  }

  getAppointmentById(id: number): Observable<ApiResponse<Appointment>> {
    return this.http.get<ApiResponse<Appointment>>(`${this.apiUrl}/${id}`);
  }

  bookAppointment(appointment: Appointment): Observable<ApiResponse<Appointment>> {
    return this.http.post<ApiResponse<Appointment>>(this.apiUrl, appointment);
  }

  updateStatus(id: number, status: AppointmentStatus): Observable<ApiResponse<Appointment>> {
    return this.http.patch<ApiResponse<Appointment>>(`${this.apiUrl}/${id}/status`, null, {
      params: new HttpParams().set('status', status)
    });
  }

  rescheduleAppointment(id: number, request: RescheduleRequest): Observable<ApiResponse<Appointment>> {
    return this.http.patch<ApiResponse<Appointment>>(`${this.apiUrl}/${id}/reschedule`, request);
  }

  cancelAppointment(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`);
  }
}
