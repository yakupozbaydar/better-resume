import { httpClient } from "@/services/http-client";
import type { ApiResponse, Favorite } from "@/services/types";

class FavoriteService {
  private readonly basePath = "/private/favorite";

  async getAll(): Promise<ApiResponse<Favorite[]>> {
    return httpClient.get<Favorite[]>(this.basePath);
  }

  async getById(id: string): Promise<ApiResponse<Favorite>> {
    return httpClient.get<Favorite>(`${this.basePath}/${id}`);
  }

  async create(data: Partial<Favorite>): Promise<ApiResponse<Favorite>> {
    return httpClient.post<Favorite>(this.basePath, data);
  }

  async update(id: string, data: Partial<Favorite>): Promise<ApiResponse<Favorite>> {
    return httpClient.put<Favorite>(`${this.basePath}/${id}`, data);
  }

  async delete(id: string): Promise<ApiResponse<void>> {
    return httpClient.delete<void>(`${this.basePath}/${id}`);
  }
}

export const favoriteService = new FavoriteService();
