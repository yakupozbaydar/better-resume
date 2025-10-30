import { httpClient } from "@/services/http-client";
import type { ApiResponse, ClinicService as ClinicServiceType } from "@/services/types";

class ClinicServiceService {
  private readonly basePath = "/private/clinicservice";

  async getAll(): Promise<ApiResponse<ClinicServiceType[]>> {
    return httpClient.get<ClinicServiceType[]>(this.basePath);
  }

  async getById(id: string): Promise<ApiResponse<ClinicServiceType>> {
    return httpClient.get<ClinicServiceType>(`${this.basePath}/${id}`);
  }

  async create(data: Partial<ClinicServiceType>): Promise<ApiResponse<ClinicServiceType>> {
    return httpClient.post<ClinicServiceType>(this.basePath, data);
  }

  async update(id: string, data: Partial<ClinicServiceType>): Promise<ApiResponse<ClinicServiceType>> {
    return httpClient.put<ClinicServiceType>(`${this.basePath}/${id}`, data);
  }

  async delete(id: string): Promise<ApiResponse<void>> {
    return httpClient.delete<void>(`${this.basePath}/${id}`);
  }
}

export const clinicServiceService = new ClinicServiceService();
