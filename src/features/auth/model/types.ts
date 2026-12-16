export type UserRole = 'DISPATCHER' | 'PILOT';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  base: string;
  licence: string;
  ratings: string[];
  flightHours: number;
  phone: string;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}

export type ProfileUpdate = Pick<User, 'name' | 'phone' | 'base'>;
