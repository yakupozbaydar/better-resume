import { httpClient } from "@/services/http-client";
import type { ApiResponse, Clinic } from "@/services/types";

export interface SearchClinicFilters {
  page?: number;
  limit?: number;
  city?: string;
  insurance?: string[];
  minPrice?: number;
  maxPrice?: number;
  stars?: number[];
  name?: string;
  type?: string;
}

export interface SearchClinicResponse<T> {
  data?: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
    dataLength: number;
  };
}

export interface ClinicSearchSuggestion {
  label: string;
  value: string;
}

class SearchService {
  private readonly basePath = "/clinics";

  /**
   * Search all clinics without filters
   */
  async searchAll(): Promise<ApiResponse<Clinic[]>> {
    return httpClient.post<Clinic[]>(`${this.basePath}/searchClinic`);
  }

  /**
   * Search clinics with advanced filters
   */
  async searchWithFilter(
    filters: SearchClinicFilters
  ): Promise<ApiResponse<SearchClinicResponse<Clinic[]>>> {
    return httpClient.post<SearchClinicResponse<Clinic[]>>(
      `${this.basePath}/findClincWithFilter`,
      filters
    );
  }

  /**
   * Search clinic names for autocomplete suggestions
   */
  async searchByName(name: string): Promise<ApiResponse<ClinicSearchSuggestion[]>> {
    return httpClient.get<ClinicSearchSuggestion[]>(
      `${this.basePath}/findClincWithname?name=${encodeURIComponent(name)}`
    );
  }

  /**
   * Get clinic by ID (public endpoint with full details)
   */
  async getClinicById(id: string): Promise<ApiResponse<Clinic>> {
    return httpClient.get<Clinic>(`${this.basePath}/${id}`);
  }
}

export const searchService = new SearchService();
