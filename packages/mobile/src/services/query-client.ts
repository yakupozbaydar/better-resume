import { QueryClient } from "@tanstack/react-query";

// Query client configuration
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Stale time: Time until data is considered stale (5 minutes)
      staleTime: 5 * 60 * 1000,
      // Cache time: Time until inactive data is garbage collected (10 minutes)
      gcTime: 10 * 60 * 1000,
      // Retry failed requests
      retry: 2,
      // Retry delay
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
      // Refetch on window focus
      refetchOnWindowFocus: false,
      // Refetch on reconnect
      refetchOnReconnect: true,
      // Refetch on mount
      refetchOnMount: true,
    },
    mutations: {
      // Retry failed mutations
      retry: 1,
      // Retry delay for mutations
      retryDelay: 1000,
    },
  },
});

// Query keys for consistent cache management
export const queryKeys = {
  // Auth
  auth: {
    current: ["auth", "current"] as const,
  },
  // User
  user: {
    all: ["user"] as const,
    current: ["user", "current"] as const,
    detail: (id: string) => ["user", id] as const,
  },
};
