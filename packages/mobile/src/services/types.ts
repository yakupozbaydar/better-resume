// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details: string;
  };
}

// Enums
export type Role = "user" | "admin";

export type Gender = "male" | "female" | "other";

export type Status = "pending" | "approved" | "rejected" | "suspended";

// Auth Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    fullName: string;
  };
  accessToken: string;
  refreshToken: string;
}

// User Types
export interface User {
  id: string;
  email: string;
  fullName: string;
  name?: string;
  phone?: string;
  dob?: string;
  gender?: Gender;
  role: Role;
  profileImage?: string;
  deletedAt?: string;
  createdAt: string;
  updatedAt: string;
}
