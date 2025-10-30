import { httpClient } from "@/services/http-client";
import type { ApiResponse, UserInsurance } from "@/services/types";

class UserInsuranceService {
  private readonly basePath = "/private/userinsurance";

  async getAll(): Promise<ApiResponse<UserInsurance[]>> {
    return httpClient.get<UserInsurance[]>(this.basePath);
  }

  async getById(id: string): Promise<ApiResponse<UserInsurance>> {
    return httpClient.get<UserInsurance>(`${this.basePath}/${id}`);
  }

  async create(data: Partial<UserInsurance>): Promise<ApiResponse<UserInsurance>> {
    return httpClient.post<UserInsurance>(this.basePath, data);
  }

  async update(id: string, data: Partial<UserInsurance>): Promise<ApiResponse<UserInsurance>> {
    return httpClient.put<UserInsurance>(`${this.basePath}/${id}`, data);
  }

  async delete(id: string): Promise<ApiResponse<void>> {
    return httpClient.delete<void>(`${this.basePath}/${id}`);
  }
}

export const userInsuranceService = new UserInsuranceService();
