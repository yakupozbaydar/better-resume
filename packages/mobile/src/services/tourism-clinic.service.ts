import { httpClient } from "@/services/http-client";
import type { ApiResponse, TourismClinic } from "@/services/types";

class TourismClinicService {
  private readonly basePath = "/private/tourismclinic";

  async getAll(): Promise<ApiResponse<TourismClinic[]>> {
    return httpClient.get<TourismClinic[]>(this.basePath);
  }

  async getById(id: string): Promise<ApiResponse<TourismClinic>> {
    return httpClient.get<TourismClinic>(`${this.basePath}/${id}`);
  }

  async create(data: Partial<TourismClinic>): Promise<ApiResponse<TourismClinic>> {
    return httpClient.post<TourismClinic>(this.basePath, data);
  }

  async update(id: string, data: Partial<TourismClinic>): Promise<ApiResponse<TourismClinic>> {
    return httpClient.put<TourismClinic>(`${this.basePath}/${id}`, data);
  }

  async delete(id: string): Promise<ApiResponse<void>> {
    return httpClient.delete<void>(`${this.basePath}/${id}`);
  }
}

export const tourismClinicService = new TourismClinicService();
