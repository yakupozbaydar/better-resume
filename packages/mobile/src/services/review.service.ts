import { httpClient } from "@/services/http-client";
import type { ApiResponse, Review } from "@/services/types";

class ReviewService {
  private readonly basePath = "/private/review";

  async getAll(): Promise<ApiResponse<Review[]>> {
    return httpClient.get<Review[]>(this.basePath);
  }

  async getById(id: string): Promise<ApiResponse<Review>> {
    return httpClient.get<Review>(`${this.basePath}/${id}`);
  }

  async create(data: Partial<Review>): Promise<ApiResponse<Review>> {
    return httpClient.post<Review>(this.basePath, data);
  }

  async update(id: string, data: Partial<Review>): Promise<ApiResponse<Review>> {
    return httpClient.put<Review>(`${this.basePath}/${id}`, data);
  }

  async delete(id: string): Promise<ApiResponse<void>> {
    return httpClient.delete<void>(`${this.basePath}/${id}`);
  }
}

export const reviewService = new ReviewService();
