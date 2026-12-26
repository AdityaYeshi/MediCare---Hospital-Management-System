export type UserRole = 'ADMIN' | 'DOCTOR' | 'RECEPTIONIST' | 'PATIENT';

export interface User {
  id?: number;
  username: string;
  fullName: string;
  email: string;
  role: UserRole;
  password?: string;
}

export interface JwtResponse {
  token: string;
  type: string;
  user: User;
}
