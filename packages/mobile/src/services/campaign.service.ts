import { httpClient } from "@/services/http-client";
import type { ApiResponse, Campaign } from "@/services/types";

class CampaignService {
  private readonly basePath = "/private/campaign";

  async getAll(): Promise<ApiResponse<Campaign[]>> {
    return httpClient.get<Campaign[]>(this.basePath);
  }

  async getById(id: string): Promise<ApiResponse<Campaign>> {
    return httpClient.get<Campaign>(`${this.basePath}/${id}`);
  }

  async create(data: Partial<Campaign>): Promise<ApiResponse<Campaign>> {
    return httpClient.post<Campaign>(this.basePath, data);
  }

  async update(id: string, data: Partial<Campaign>): Promise<ApiResponse<Campaign>> {
    return httpClient.put<Campaign>(`${this.basePath}/${id}`, data);
  }

  async delete(id: string): Promise<ApiResponse<void>> {
    return httpClient.delete<void>(`${this.basePath}/${id}`);
  }
}

export const campaignService = new CampaignService();
