import { httpClient } from "@/services/http-client";
import type { ApiResponse, Event } from "@/services/types";

class EventService {
  private readonly basePath = "/private/event";

  async getAll(): Promise<ApiResponse<Event[]>> {
    return httpClient.get<Event[]>(this.basePath);
  }

  async getById(id: string): Promise<ApiResponse<Event>> {
    return httpClient.get<Event>(`${this.basePath}/${id}`);
  }

  async create(data: Partial<Event>): Promise<ApiResponse<Event>> {
    return httpClient.post<Event>(this.basePath, data);
  }

  async update(id: string, data: Partial<Event>): Promise<ApiResponse<Event>> {
    return httpClient.put<Event>(`${this.basePath}/${id}`, data);
  }

  async delete(id: string): Promise<ApiResponse<void>> {
    return httpClient.delete<void>(`${this.basePath}/${id}`);
  }
}

export const eventService = new EventService();
