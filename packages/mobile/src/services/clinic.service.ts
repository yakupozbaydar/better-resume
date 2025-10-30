import { httpClient } from "@/services/http-client";
import type { ApiResponse, Clinic } from "@/services/types";

class ClinicService {
  private readonly basePath = "/private/clinic";

  async getAll(): Promise<ApiResponse<Clinic[]>> {
    return httpClient.get<Clinic[]>(this.basePath);
  }

  async getById(id: string): Promise<ApiResponse<Clinic>> {
    return httpClient.get<Clinic>(`${this.basePath}/${id}`);
  }

  async create(data: Partial<Clinic>): Promise<ApiResponse<Clinic>> {
    return httpClient.post<Clinic>(this.basePath, data);
  }

  async update(id: string, data: Partial<Clinic>): Promise<ApiResponse<Clinic>> {
    return httpClient.put<Clinic>(`${this.basePath}/${id}`, data);
  }

  async delete(id: string): Promise<ApiResponse<void>> {
    return httpClient.delete<void>(`${this.basePath}/${id}`);
  }
}

export const clinicService = new ClinicService();
