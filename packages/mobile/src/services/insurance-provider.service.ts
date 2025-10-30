import { httpClient } from "@/services/http-client";
import type { ApiResponse, InsuranceProvider } from "@/services/types";

class InsuranceProviderService {
  private readonly basePath = "/private/insuranceprovider";

  async getAll(): Promise<ApiResponse<InsuranceProvider[]>> {
    return httpClient.get<InsuranceProvider[]>(this.basePath);
  }

  async getById(id: string): Promise<ApiResponse<InsuranceProvider>> {
    return httpClient.get<InsuranceProvider>(`${this.basePath}/${id}`);
  }

  async create(data: Partial<InsuranceProvider>): Promise<ApiResponse<InsuranceProvider>> {
    return httpClient.post<InsuranceProvider>(this.basePath, data);
  }

  async update(id: string, data: Partial<InsuranceProvider>): Promise<ApiResponse<InsuranceProvider>> {
    return httpClient.put<InsuranceProvider>(`${this.basePath}/${id}`, data);
  }

  async delete(id: string): Promise<ApiResponse<void>> {
    return httpClient.delete<void>(`${this.basePath}/${id}`);
  }
}

export const insuranceProviderService = new InsuranceProviderService();
