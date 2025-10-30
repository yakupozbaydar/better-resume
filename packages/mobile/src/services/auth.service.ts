import { httpClient } from "@/services/http-client";
import type { ApiResponse, LoginRequest, RegisterRequest, AuthResponse } from "@/services/types";

class AuthService {
  async login(credentials: LoginRequest): Promise<ApiResponse<AuthResponse>> {
    return httpClient.post<AuthResponse>("/auth/login", credentials);
  }

  async register(data: RegisterRequest): Promise<ApiResponse<AuthResponse>> {
    return httpClient.post<AuthResponse>("/auth/register", data);
  }

  setToken(token: string | null): void {
    httpClient.setToken(token);
  }

  getToken(): string | null {
    return httpClient.getToken();
  }
}

export const authService = new AuthService();
