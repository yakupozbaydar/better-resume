import { httpClient } from "@/services/http-client";
import type { ApiResponse, User } from "@/services/types";

class UserService {
  private readonly basePath = "/private/user";

  async getAll(): Promise<ApiResponse<User[]>> {
    return httpClient.get<User[]>(this.basePath);
  }

  async getById(id: string): Promise<ApiResponse<User>> {
    return httpClient.get<User>(`${this.basePath}/${id}`);
  }

  async getCurrent(): Promise<ApiResponse<User>> {
    const response = await httpClient.get<User[] | User>(this.basePath);
    
    // API bazen array döndürüyor, ilk elemanı al
    if (response.success && response.data) {
      if (Array.isArray(response.data)) {
        return {
          ...response,
          data: response.data[0],
        };
      }
    }
    
    return response as ApiResponse<User>;
  }

  async create(data: Partial<User>): Promise<ApiResponse<User>> {
    return httpClient.post<User>(this.basePath, data);
  }

  async update(id: string, data: Partial<User>): Promise<ApiResponse<User>> {
    return httpClient.put<User>(`${this.basePath}/${id}`, data);
  }

  async updateCurrent(data: Partial<User>): Promise<ApiResponse<User>> {
    return httpClient.put<User>(this.basePath, data);
  }

  async delete(id: string): Promise<ApiResponse<void>> {
    return httpClient.delete<void>(`${this.basePath}/${id}`);
  }
}

export const userService = new UserService();
