import { httpClient } from "@/services/http-client";
import type { ApiResponse, AIAssessment, CreateAIAssessmentRequest } from "@/services/types";

class AIAssessmentService {
  private readonly basePath = "/private/aiassessment";

  async getAll(): Promise<ApiResponse<AIAssessment[]>> {
    return httpClient.get<AIAssessment[]>(this.basePath);
  }

  async getById(id: string): Promise<ApiResponse<AIAssessment>> {
    return httpClient.get<AIAssessment>(`${this.basePath}/${id}`);
  }

  async create(data: CreateAIAssessmentRequest): Promise<ApiResponse<AIAssessment>> {
    return httpClient.post<AIAssessment>(this.basePath, data);
  }

  async update(id: string, data: Partial<AIAssessment>): Promise<ApiResponse<AIAssessment>> {
    return httpClient.put<AIAssessment>(`${this.basePath}/${id}`, data);
  }

  async delete(id: string): Promise<ApiResponse<void>> {
    return httpClient.delete<void>(`${this.basePath}/${id}`);
  }
}

export const aiAssessmentService = new AIAssessmentService();
