import { httpClient } from "@/services/http-client";
import type { ApiResponse, SupportTicket } from "@/services/types";

class SupportTicketService {
  private readonly basePath = "/private/supportticket";

  async getAll(): Promise<ApiResponse<SupportTicket[]>> {
    return httpClient.get<SupportTicket[]>(this.basePath);
  }

  async getById(id: string): Promise<ApiResponse<SupportTicket>> {
    return httpClient.get<SupportTicket>(`${this.basePath}/${id}`);
  }

  async create(data: Partial<SupportTicket>): Promise<ApiResponse<SupportTicket>> {
    return httpClient.post<SupportTicket>(this.basePath, data);
  }

  async update(id: string, data: Partial<SupportTicket>): Promise<ApiResponse<SupportTicket>> {
    return httpClient.put<SupportTicket>(`${this.basePath}/${id}`, data);
  }

  async delete(id: string): Promise<ApiResponse<void>> {
    return httpClient.delete<void>(`${this.basePath}/${id}`);
  }
}

export const supportTicketService = new SupportTicketService();
