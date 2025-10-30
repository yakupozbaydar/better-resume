import { httpClient } from "@/services/http-client";
import type { ApiResponse, Dependent } from "@/services/types";

class DependentService {
  private readonly basePath = "/private/dependent";

  async getAll(): Promise<ApiResponse<Dependent[]>> {
    return httpClient.get<Dependent[]>(this.basePath);
  }

  async getById(id: string): Promise<ApiResponse<Dependent>> {
    return httpClient.get<Dependent>(`${this.basePath}/${id}`);
  }

  async create(data: Partial<Dependent>): Promise<ApiResponse<Dependent>> {
    return httpClient.post<Dependent>(this.basePath, data);
  }

  async update(id: string, data: Partial<Dependent>): Promise<ApiResponse<Dependent>> {
    return httpClient.put<Dependent>(`${this.basePath}/${id}`, data);
  }

  async delete(id: string): Promise<ApiResponse<void>> {
    return httpClient.delete<void>(`${this.basePath}/${id}`);
  }
}

export const dependentService = new DependentService();
