import { httpClient } from "@/services/http-client";
import type { ApiResponse, Appointment } from "@/services/types";

class AppointmentService {
  private readonly basePath = "/private/appointment";

  async getAll(): Promise<ApiResponse<Appointment[]>> {
    return httpClient.get<Appointment[]>(this.basePath);
  }

  async getById(id: string): Promise<ApiResponse<Appointment>> {
    return httpClient.get<Appointment>(`${this.basePath}/${id}`);
  }

  async create(data: Partial<Appointment>): Promise<ApiResponse<Appointment>> {
    return httpClient.post<Appointment>(this.basePath, data);
  }

  async update(id: string, data: Partial<Appointment>): Promise<ApiResponse<Appointment>> {
    return httpClient.put<Appointment>(`${this.basePath}/${id}`, data);
  }

  async delete(id: string): Promise<ApiResponse<void>> {
    return httpClient.delete<void>(`${this.basePath}/${id}`);
  }
}

export const appointmentService = new AppointmentService();
