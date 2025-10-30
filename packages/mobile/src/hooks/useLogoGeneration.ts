import { useState, useEffect, useCallback } from "react";
import {
  apiService,
  LogoGenerationRequest,
  GenerationStatus,
} from "../services/api";

export const useLogoGeneration = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [generationId, setGenerationId] = useState<string | null>(null);
  const [status, setStatus] = useState<GenerationStatus | null>(null);
  const [pollingInterval, setPollingInterval] = useState<NodeJS.Timeout | null>(
    null,
  );

  // Logo üretimini başlat
  const generateLogo = useCallback(async (request: LogoGenerationRequest) => {
    try {
      setIsLoading(true);
      setError(null);
      const response = await apiService.generateLogo(request);
      setGenerationId(response.generationId);

      // Durumu kontrol etmeye başla
      const interval = setInterval(async () => {
        try {
          const newStatus = await apiService.getGenerationStatus(
            response.generationId,
          );
          setStatus(newStatus);

          if (newStatus.status === "done" || newStatus.status === "error") {
            setIsLoading(false);
            clearInterval(interval);
          }
        } catch (err) {
          console.error("Status check error:", err);
          clearInterval(interval);
        }
      }, 2000); // Her 2 saniyede bir kontrol et

      setPollingInterval(interval);
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred");
      setIsLoading(false);
    }
  }, []);

  // Cleanup
  useEffect(() => {
    return () => {
      if (pollingInterval) {
        clearInterval(pollingInterval);
      }
    };
  }, [pollingInterval]);

  return {
    generateLogo,
    isLoading,
    error,
    status,
    generationId,
  };
};
