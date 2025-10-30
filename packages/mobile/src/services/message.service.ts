import { httpClient } from "@/services/http-client";
import type { ApiResponse, Message } from "@/services/types";

class MessageService {
  private readonly basePath = "/private/message";

  async getAll(): Promise<ApiResponse<Message[]>> {
    return httpClient.get<Message[]>(this.basePath);
  }

  async getById(id: string): Promise<ApiResponse<Message>> {
    return httpClient.get<Message>(`${this.basePath}/${id}`);
  }

  async create(data: Partial<Message>): Promise<ApiResponse<Message>> {
    return httpClient.post<Message>(this.basePath, data);
  }

  async update(id: string, data: Partial<Message>): Promise<ApiResponse<Message>> {
    return httpClient.put<Message>(`${this.basePath}/${id}`, data);
  }

  async delete(id: string): Promise<ApiResponse<void>> {
    return httpClient.delete<void>(`${this.basePath}/${id}`);
  }
}

export const messageService = new MessageService();
