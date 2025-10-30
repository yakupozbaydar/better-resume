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
  // Appointment
  appointment: {
    all: ["appointment"] as const,
    detail: (id: string) => ["appointment", id] as const,
    byUser: (userId: string) => ["appointment", "user", userId] as const,
  },
  // Clinic
  clinic: {
    all: ["clinic"] as const,
    detail: (id: string) => ["clinic", id] as const,
    nearby: (lat: number, lng: number) => ["clinic", "nearby", lat, lng] as const,
  },
  // Clinic Doctor
  clinicDoctor: {
    all: ["clinicDoctor"] as const,
    byClinic: (clinicId: string) => ["clinicDoctor", "clinic", clinicId] as const,
    byDoctor: (doctorId: string) => ["clinicDoctor", "doctor", doctorId] as const,
  },
  // Clinic Service
  clinicService: {
    all: ["clinicService"] as const,
    byClinic: (clinicId: string) => ["clinicService", "clinic", clinicId] as const,
  },
  // Dependent
  dependent: {
    all: ["dependent"] as const,
    detail: (id: string) => ["dependent", id] as const,
  },
  // Campaign
  campaign: {
    all: ["campaign"] as const,
    detail: (id: string) => ["campaign", id] as const,
    active: ["campaign", "active"] as const,
  },
  // Review
  review: {
    all: ["review"] as const,
    byClinic: (clinicId: string) => ["review", "clinic", clinicId] as const,
    byDoctor: (doctorId: string) => ["review", "doctor", doctorId] as const,
  },
  // Message
  message: {
    all: ["message"] as const,
    conversation: (userId: string) => ["message", "conversation", userId] as const,
  },
  // Favorite
  favorite: {
    all: ["favorite"] as const,
    clinics: ["favorite", "clinics"] as const,
    doctors: ["favorite", "doctors"] as const,
  },
  // Insurance Provider
  insuranceProvider: {
    all: ["insuranceProvider"] as const,
    detail: (id: string) => ["insuranceProvider", id] as const,
  },
  // User Insurance
  userInsurance: {
    all: ["userInsurance"] as const,
    detail: (id: string) => ["userInsurance", id] as const,
  },
  // Request
  request: {
    all: ["request"] as const,
    detail: (id: string) => ["request", id] as const,
  },
  // Support Ticket
  supportTicket: {
    all: ["supportTicket"] as const,
    detail: (id: string) => ["supportTicket", id] as const,
  },
  // Subscription
  subscription: {
    all: ["subscription"] as const,
    current: ["subscription", "current"] as const,
  },
  // Event
  event: {
    all: ["event"] as const,
    detail: (id: string) => ["event", id] as const,
    upcoming: ["event", "upcoming"] as const,
  },
  // AI Assessment
  aiAssessment: {
    all: ["aiAssessment"] as const,
    detail: (id: string) => ["aiAssessment", id] as const,
  },
  // Tourism Clinic
  tourismClinic: {
    all: ["tourismClinic"] as const,
    detail: (id: string) => ["tourismClinic", id] as const,
  },
};
