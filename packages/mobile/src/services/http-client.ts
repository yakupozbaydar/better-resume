import axios, { type AxiosInstance, type AxiosRequestConfig, type AxiosError } from "axios";
import Constants from "expo-constants";
import { Platform } from "react-native";
import type { ApiResponse } from "./types";

// Auto-detect API URL based on platform
const getApiBaseUrl = () => {
  // If explicitly set in app.json, use that
  if (Constants.expoConfig?.extra?.apiUrl) {
    console.log("[HTTP Client] Using API URL from app.json:", Constants.expoConfig.extra.apiUrl);
    return Constants.expoConfig.extra.apiUrl;
  }

  // For web platform, use localhost
  if (Platform.OS === "web") {
    console.log("[HTTP Client] Web platform detected, using localhost:3001");
    return "http://localhost:3001";
  }

  // For native (iOS/Android) in development, use machine IP instead of localhost
  // This allows emulator/simulator to reach the host machine
  if (__DEV__) {
    console.log("[HTTP Client] Development mode, trying to detect machine IP");
    // Common IPs for emulator->host communication
    // Android emulator: 10.0.2.2 reaches host
    // iOS simulator: 127.0.0.1 or 192.168.x.x reaches host
    // For maximum compatibility, try 10.0.2.2 first (Android standard)
    try {
      return "http://10.0.2.2:3001"; // Android emulator default
    } catch {
      return "http://192.168.1.2:3001";
    }
  }

  return "http://192.168.1.2:3001";
};

const API_BASE_URL = getApiBaseUrl();

class HttpClient {
  private axiosInstance: AxiosInstance;
  private token: string | null = null;

  constructor() {
    console.log("[HTTP Client] Base URL:", `${API_BASE_URL}/api/v1`);

    this.axiosInstance = axios.create({
      baseURL: `${API_BASE_URL}/api/v1`,
      timeout: 30000, // 30 seconds timeout
      headers: {
        "Content-Type": "application/json",
      },
    });

    this.setupInterceptors();
  }

  private setupInterceptors(): void {
    // Request interceptor
    this.axiosInstance.interceptors.request.use(
      (config) => {
        // Add authorization token if available
        if (this.token) {
          config.headers.Authorization = `Bearer ${this.token}`;
        }

        // Log request
        console.log(`[HTTP] ${config.method?.toUpperCase()} ${config.url}`);
        if (config.data) {
          console.log("[HTTP] Request body:", config.data);
        }

        return config;
      },
      (error) => {
        console.error("[HTTP] Request interceptor error:", error);
        return Promise.reject(error);
      }
    );

    // Response interceptor
    this.axiosInstance.interceptors.response.use(
      (response) => {
        console.log(`[HTTP] Response status: ${response.status} ${response.statusText}`);
        console.log("[HTTP] Response data:", response.data);
        return response;
      },
      (error: AxiosError) => {
        if (error.response) {
          // Server responded with error status
          console.error(
            `[HTTP] Response error: ${error.response.status} ${error.response.statusText}`
          );
          console.error("[HTTP] Error data:", error.response.data);
        } else if (error.request) {
          // Request made but no response received
          console.error("[HTTP] No response received:", error.message);
        } else {
          // Error setting up request
          console.error("[HTTP] Request setup error:", error.message);
        }
        return Promise.reject(error);
      }
    );
  }

  setToken(token: string | null): void {
    this.token = token;
  }

  getToken(): string | null {
    return this.token;
  }

  async request<T>(
    endpoint: string,
    config: AxiosRequestConfig = {}
  ): Promise<ApiResponse<T>> {
    try {
      const response = await this.axiosInstance.request<ApiResponse<T>>({
        url: endpoint,
        ...config,
      });

      // If response is already in ApiResponse format, return it
      if (response.data && typeof response.data === "object" && "success" in response.data) {
        return response.data;
      }

      // Otherwise wrap it in ApiResponse format
      return {
        success: true,
        data: response.data as T,
      };
    } catch (error) {
      const axiosError = error as AxiosError<ApiResponse<T>>;

      // If server responded with an error status code
      if (axiosError.response) {
        const status = axiosError.response.status;
        const errorData = axiosError.response.data;

        // Try to extract error message from response
        let message = `Server error (HTTP ${status})`;

        if (errorData && typeof errorData === "object") {
          message = (errorData as any).message || (errorData as any).error?.message || message;
        }

        console.error(`[HTTP] Status ${status}:`, message);
        throw new Error(message);
      }

      // Network error (no response)
      if (axiosError.request) {
        console.error("[HTTP] No response received:", axiosError.message);
        throw new Error("Network request failed. Please check your connection.");
      }

      // Request setup error
      console.error("[HTTP] Request setup error:", axiosError.message);
      throw new Error(axiosError.message || "Failed to setup request");
    }
  }

  async get<T>(endpoint: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: "GET" });
  }

  async post<T>(
    endpoint: string,
    body?: unknown,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    console.log("[HTTP Client] POST called with endpoint:", endpoint);
    console.log("[HTTP Client] Full URL will be:", `${this.axiosInstance.defaults.baseURL}${endpoint}`);
    return this.request<T>(endpoint, {
      ...config,
      method: "POST",
      data: body,
    });
  }

  async put<T>(
    endpoint: string,
    body?: unknown,
    config?: AxiosRequestConfig
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      ...config,
      method: "PUT",
      data: body,
    });
  }

  async delete<T>(endpoint: string, config?: AxiosRequestConfig): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { ...config, method: "DELETE" });
  }
}

export const httpClient = new HttpClient();
