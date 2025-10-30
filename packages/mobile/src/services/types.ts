// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
    details: string;
  };
}

// Enums
export type Role = "user" | "clinic_admin" | "tourism_admin" | "admin";

export type Gender = "male" | "female" | "other";

export type Status = "pending" | "approved" | "rejected" | "suspended";

export type PlanType = "free" | "standard" | "premium" | "enterprise";

export type TargetType = "admin" | "clinic" | "tourism";

export type FavoriteType = "clinic" | "doctor" | "tourism";

export type RequestStatus = "pending" | "accepted" | "rejected";

export type AppointmentStatus =
  | "pending"
  | "confirmed"
  | "cancelled"
  | "completed";

export type TicketStatus = "open" | "in_progress" | "resolved" | "closed";

// Auth Types
export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
}

export interface AuthResponse {
  user: {
    id: string;
    email: string;
    fullName: string;
  };
  accessToken: string;
  refreshToken: string;
}

// User Types
export interface User {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  dob?: string; // ISO date string
  gender?: Gender;
  role: Role;
  profileImage?: string;
  deletedAt?: string;
  createdAt: string;
  updatedAt: string;
}

// Clinic Types
export interface Clinic {
  id: string;
  name: string;
  slug: string;
  email: string;
  phone: string;
  address: string;
  location?: string;
  country: string;
  description: string;
  profileImage?: string;
  bannerImage?: string;
  Badge?: string;
  InsuranceTypes?: string[]; // Json array
  FoundingDate?: number;
  Star?: number;
  ConsultationPrice?: number;
  workingHours?: WorkingHours; // Json object
  status: Status;
  createdAt: string;
  // Relations
  doctors?: ClinicDoctor[];
  services?: ClinicService[];
  reviews?: Review[];
  appointments?: Appointment[];
  subscription?: Subscription;
}

export interface WorkingHours {
  [day: string]: {
    open?: string;
    close?: string;
    isOpen: boolean;
  };
}

// Clinic Doctor Types
export interface ClinicDoctor {
  id: string;
  clinicId: string;
  name: string;
  specialty: string;
  photoUrl?: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  // Relations
  clinic?: Clinic;
  reviews?: Review[];
  appointments?: Appointment[];
}

// Clinic Service Types
export interface ClinicService {
  id: string;
  clinicId: string;
  serviceName: string;
  price: number;
  description?: string;
  durationMinutes: number;
  // Relations
  clinic?: Clinic;
}

// Appointment Types
export interface Appointment {
  id: string;
  userId: string;
  clinicId: string;
  doctorId?: string;
  serviceId?: string;
  dependentId?: string;
  date: string; // Date in YYYY-MM-DD format
  time: string; // Time in HH:MM format
  scheduledAt: string; // ISO datetime string (computed on backend)
  notes?: string;
  status: AppointmentStatus;
  createdAt: string;
  // Relations
  user?: User;
  clinic?: Clinic;
  doctor?: ClinicDoctor;
  dependent?: Dependent;
}

// Dependent Types (Family Members)
export interface Dependent {
  id: string;
  userId: string;
  fullName: string;
  dob: string; // ISO date string
  gender: Gender;
  relation: string;
  createdAt: string;
  // Relations
  user?: User;
  appointments?: Appointment[];
  aiAssessments?: AIAssessment[];
  requests?: Request[];
}

// Tourism Clinic Types
export interface TourismClinic {
  id: string;
  name: string;
  slug: string;
  country: string;
  address: string;
  phone: string;
  email: string;
  profileImage?: string;
  status: Status;
  createdAt: string;
  // Relations
  campaigns?: Campaign[];
  reviews?: Review[];
  requests?: Request[];
  subscription?: Subscription;
}

// Campaign Types
export interface Campaign {
  id: string;
  tourismClinicId: string;
  title: string;
  description: string;
  price: number;
  imageUrl?: string;
  status: Status;
  startDate: string;
  endDate: string;
  // Relations
  tourismClinic?: TourismClinic;
}

// Review Types
export interface Review {
  id: string;
  userId: string;
  clinicId?: string;
  doctorId?: string;
  tourismClinicId?: string;
  rating: number;
  comment: string;
  createdAt: string;
  // Relations
  user?: User;
  clinic?: Clinic;
  doctor?: ClinicDoctor;
  tourismClinic?: TourismClinic;
}

// Message Types
export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  message: string;
  attachments?: Record<string, unknown>; // Json
  isRead: boolean;
  sentAt: string;
  // Relations
  sender?: User;
  receiver?: User;
}

// Favorite Types
export interface Favorite {
  id: string;
  userId: string;
  targetId: string;
  type: FavoriteType;
  // Relations
  user?: User;
}

// Insurance Provider Types
export interface InsuranceProvider {
  id: string;
  name: string;
  logoUrl?: string;
  websiteUrl?: string;
  description?: string;
  // Relations
  userInsurance?: UserInsurance[];
}

// User Insurance Types
export interface UserInsurance {
  id: string;
  userId: string;
  providerId: string;
  policyNumber?: string;
  validUntil: string; // ISO date string
  // Relations
  user?: User;
  provider?: InsuranceProvider;
}

// Request Types (General Requests)
export interface Request {
  id: string;
  userId: string;
  clinicId?: string;
  tourismClinicId?: string;
  dependentId?: string;
  message: string;
  status: RequestStatus;
  timestamp: string;
  // Relations
  user?: User;
  clinic?: Clinic;
  tourismClinic?: TourismClinic;
  dependent?: Dependent;
}

// Support Ticket Types
export interface SupportTicket {
  id: string;
  userId: string;
  target: TargetType;
  subject: string;
  description: string;
  status: TicketStatus;
  createdAt: string;
  // Relations
  user?: User;
}

// Subscription Types
export interface Subscription {
  id: string;
  planType: PlanType;
  price: number;
  startedAt: string;
  expiresAt: string;
  status: string;
  stripeCustomerId: string;
  clinicId?: string;
  tourismClinicId?: string;
  // Relations
  clinic?: Clinic;
  tourismClinic?: TourismClinic;
}

// Event Types (Analytics)
export interface Event {
  id: string;
  userId?: string;
  type: string; // click, view, share, error
  targetType: string; // insurance, campaign, clinic, etc.
  targetId?: string;
  metadata?: Record<string, unknown>; // Json
  createdAt: string;
  // Relations
  user?: User;
}

// AI Assessment Types
export interface AIAssessment {
  id: string;
  userId: string;
  dependentId?: string;
  symptoms: string[];
  images: string[]; // URLs or base64
  assessment: string;
  recommendations: string[];
  confidence: number;
  createdAt: string;
  // Relations
  user?: User;
  dependent?: Dependent;
}

export interface CreateAIAssessmentRequest {
  symptoms: string[];
  images: string[]; // base64 encoded images
}
