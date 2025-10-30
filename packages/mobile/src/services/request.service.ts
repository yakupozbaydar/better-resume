import { httpClient } from "@/services/http-client";
import type { ApiResponse, Request } from "@/services/types";

class RequestService {
  private readonly basePath = "/private/request";

  async getAll(): Promise<ApiResponse<Request[]>> {
    return httpClient.get<Request[]>(this.basePath);
  }

  async getById(id: string): Promise<ApiResponse<Request>> {
    return httpClient.get<Request>(`${this.basePath}/${id}`);
  }

  async create(data: Partial<Request>): Promise<ApiResponse<Request>> {
    return httpClient.post<Request>(this.basePath, data);
  }

  async update(id: string, data: Partial<Request>): Promise<ApiResponse<Request>> {
    return httpClient.put<Request>(`${this.basePath}/${id}`, data);
  }

  async delete(id: string): Promise<ApiResponse<void>> {
    return httpClient.delete<void>(`${this.basePath}/${id}`);
  }
}

export const requestService = new RequestService();
