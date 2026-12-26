import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { MedicalRecord } from '../models/medical-record.model';
import { ApiResponse } from '../models/api-response.model';

@Injectable({
  providedIn: 'root'
})
export class MedicalRecordService {
  private apiUrl = 'http://localhost:8080/api/medical-records';

  constructor(private http: HttpClient) {}

  getMedicalRecords(patientId?: number, doctorId?: number, query?: string): Observable<ApiResponse<MedicalRecord[]>> {
    let params = new HttpParams();
    if (patientId) params = params.set('patientId', patientId.toString());
    if (doctorId) params = params.set('doctorId', doctorId.toString());
    if (query && query.trim()) params = params.set('query', query.trim());

    return this.http.get<ApiResponse<MedicalRecord[]>>(this.apiUrl, { params });
  }

  getRecordsByPatientId(patientId: number): Observable<ApiResponse<MedicalRecord[]>> {
    return this.http.get<ApiResponse<MedicalRecord[]>>(`${this.apiUrl}/patient/${patientId}`);
  }

  createRecord(record: MedicalRecord): Observable<ApiResponse<MedicalRecord>> {
    return this.http.post<ApiResponse<MedicalRecord>>(this.apiUrl, record);
  }

  deleteRecord(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/${id}`);
  }
}
