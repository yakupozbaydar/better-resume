import { httpClient } from "@/services/http-client";
import type { ApiResponse, ClinicDoctor } from "@/services/types";

class ClinicDoctorService {
  private readonly basePath = "/private/clinicdoctor";

  async getAll(): Promise<ApiResponse<ClinicDoctor[]>> {
    return httpClient.get<ClinicDoctor[]>(this.basePath);
  }

  async getById(id: string): Promise<ApiResponse<ClinicDoctor>> {
    return httpClient.get<ClinicDoctor>(`${this.basePath}/${id}`);
  }

  async create(data: Partial<ClinicDoctor>): Promise<ApiResponse<ClinicDoctor>> {
    return httpClient.post<ClinicDoctor>(this.basePath, data);
  }

  async update(id: string, data: Partial<ClinicDoctor>): Promise<ApiResponse<ClinicDoctor>> {
    return httpClient.put<ClinicDoctor>(`${this.basePath}/${id}`, data);
  }

  async delete(id: string): Promise<ApiResponse<void>> {
    return httpClient.delete<void>(`${this.basePath}/${id}`);
  }
}

export const clinicDoctorService = new ClinicDoctorService();
