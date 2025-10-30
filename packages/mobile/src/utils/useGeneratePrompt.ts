import { useMutation } from "@tanstack/react-query";
import { apiService } from "@/services/api";

export const useGeneratePrompt = () => {
  const { mutateAsync: generatePrompt, isPending } = useMutation({
    mutationFn: async () => {
      const response = await apiService.generateRandomPrompt();
      return response;
    },
  });

  return { generatePrompt, isPending };
};
