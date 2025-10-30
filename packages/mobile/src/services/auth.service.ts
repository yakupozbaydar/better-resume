import { httpClient } from "@/services/http-client";
import type { ApiResponse, LoginRequest, RegisterRequest, AuthResponse } from "@/services/types";

class AuthService {
  async login(credentials: LoginRequest): Promise<ApiResponse<AuthResponse>> {
    return httpClient.post<AuthResponse>("/auth/login", credentials);
  }

  async register(data: RegisterRequest): Promise<ApiResponse<AuthResponse>> {
    return httpClient.post<AuthResponse>("/auth/register", data);
  }

  async getProfile(): Promise<ApiResponse<any>> {
    return httpClient.get<any>("/auth/profile");
  }

  async updateProfile(data: Partial<any>): Promise<ApiResponse<any>> {
    return httpClient.put<any>("/auth/profile", data);
  }

  async logout(): Promise<ApiResponse<void>> {
    return httpClient.post<void>("/auth/logout", {});
  }

  setToken(token: string | null): void {
    httpClient.setToken(token);
  }

  getToken(): string | null {
    return httpClient.getToken();
  }
}

export const authService = new AuthService();
