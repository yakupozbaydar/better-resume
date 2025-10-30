import { httpClient } from "@/services/http-client";
import type { ApiResponse, Subscription } from "@/services/types";

class SubscriptionService {
  private readonly basePath = "/private/subscription";

  async getAll(): Promise<ApiResponse<Subscription[]>> {
    return httpClient.get<Subscription[]>(this.basePath);
  }

  async getById(id: string): Promise<ApiResponse<Subscription>> {
    return httpClient.get<Subscription>(`${this.basePath}/${id}`);
  }

  async create(data: Partial<Subscription>): Promise<ApiResponse<Subscription>> {
    return httpClient.post<Subscription>(this.basePath, data);
  }

  async update(id: string, data: Partial<Subscription>): Promise<ApiResponse<Subscription>> {
    return httpClient.put<Subscription>(`${this.basePath}/${id}`, data);
  }

  async delete(id: string): Promise<ApiResponse<void>> {
    return httpClient.delete<void>(`${this.basePath}/${id}`);
  }
}

export const subscriptionService = new SubscriptionService();
