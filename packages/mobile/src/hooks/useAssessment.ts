import { useMutation, useQuery } from "@tanstack/react-query";
import { aiAssessmentService } from "@/services/ai-assessment.service";
import type { CreateAIAssessmentRequest, AIAssessment } from "@/services/types";

/**
 * Hook for submitting AI assessment
 */
export const useSubmitAssessment = () => {
  return useMutation({
    mutationFn: async (data: CreateAIAssessmentRequest) => {
      const response = await aiAssessmentService.create(data);
      return response;
    },
    onError: (error) => {
      console.error("[useSubmitAssessment] Assessment submission error:", error);
    },
  });
};

/**
 * Hook to get all assessments for the current user
 */
export const useAssessments = () => {
  return useQuery({
    queryKey: ["assessments"],
    queryFn: async () => {
      const response = await aiAssessmentService.getAll();
      if (!response.success || !response.data) {
        throw new Error(response.error?.message || "Failed to fetch assessments");
      }
      return response.data;
    },
  });
};

/**
 * Hook to get a specific assessment by ID
 */
export const useAssessment = (id: string) => {
  return useQuery({
    queryKey: ["assessment", id],
    queryFn: async () => {
      const response = await aiAssessmentService.getById(id);
      if (!response.success || !response.data) {
        throw new Error(response.error?.message || "Failed to fetch assessment");
      }
      return response.data;
    },
    enabled: !!id,
  });
};
