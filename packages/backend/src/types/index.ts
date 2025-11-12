import { Request } from 'express';
import type { CVData } from '../db/types';

// ==================== Database Schema Types ====================
// Re-export database types for convenience
export type {
  PersonalInfo,
  Experience,
  Education,
  Skill,
  Language,
  Certification,
  Project,
  Award,
  Publication,
  Volunteering,
  Reference,
  JobParsedData,
  JobAnalysisResult as JobAnalysisResult,
  TemplateStructure,
  TemplateStyling,
  CVData,
  CVModifications,
  OfferDetails,
  ActivityLogDetails,
} from '../db/types';

// Alias for backwards compatibility
export type { JobAnalysisResult as JobAnalysis } from '../db/types';

// ==================== Common Types ====================

export interface ApiResponse<T = any> {
  success: boolean;
  message?: string;
  data?: T;
  error?: {
    code: string;
    message: string;
    details?: any;
  };
}

// ==================== User & Auth Types ====================

export interface User {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  passwordHash?: string;
  avatarUrl?: string;
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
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

export interface JwtPayload {
  userId: string;
  iat?: number;
  exp?: number;
}

export interface AuthRequest extends Request {
  user?: {
    id: string;
    email: string;
    fullName: string;
  };
}

// ==================== CV Types ====================
// Note: PersonalInfo, Experience, Education, Skill, CVData are imported from db/types

export interface CVVersion {
  id: string;
  userId: string;
  cvData: CVData;
  jobDescription?: string;
  optimizationNotes?: string;
  createdAt: Date;
}

export interface CVTemplate {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
  preview?: string | null;
}

// ==================== Job Types ====================

export interface JobListing {
  id: string;
  userId: string;
  title: string;
  company: string;
  location?: string;
  salary?: string;
  type?: string;
  description: string;
  requirements?: string[];
  benefits?: string[];
  sourceUrl?: string;
  postedDate?: Date;
  applicationDeadline?: Date;
  status: 'active' | 'closed' | 'expired';
  matchScore?: number;
  createdAt: Date;
  updatedAt: Date;
}

// Note: JobAnalysis is imported as JobAnalysisResult from db/types

// ==================== Application Types ====================

export interface Application {
  id: string;
  userId: string;
  jobId: string;
  cvVersionId?: string;
  status: 'draft' | 'submitted' | 'in_review' | 'interview' | 'rejected' | 'accepted';
  appliedDate?: Date;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// ==================== AI Analysis Types ====================

export interface OptimizeCVRequest {
  cvData: CVData;
  jobDescription: string;
  templateId?: string;
}

export interface OptimizeCVResponse {
  optimizedCV: CVData;
  optimizationSummary: string;
  pdf: {
    filename: string;
    filePath: string;
    downloadUrl: string;
    fileSize: number;
  };
}

export interface AIAnalysisResult {
  matchScore: number;
  strengths: string[];
  weaknesses: string[];
  recommendations: string[];
  skillsMatch: {
    matched: string[];
    missing: string[];
  };
}

// ==================== PDF Generation Types ====================

export interface PDFGenerationOptions {
  templateId?: string;
  includePhoto?: boolean;
  fontSize?: number;
  margins?: {
    top: number;
    right: number;
    bottom: number;
    left: number;
  };
}

export interface GeneratedPDF {
  filename: string;
  filePath: string;
  downloadUrl: string;
  fileSize: number;
}

// ==================== Database Types ====================

export interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  max?: number;
  idleTimeoutMillis?: number;
  connectionTimeoutMillis?: number;
}

// ==================== Configuration Types ====================

export interface AppConfig {
  port: number;
  nodeEnv: string;
  apiVersion: string;
  corsOrigin: string[];
  jwtSecret: string;
  jwtExpiresIn: string;
  jwtRefreshSecret: string;
  jwtRefreshExpiresIn: string;
  geminiApiKey?: string;
  openaiApiKey?: string;
  database: DatabaseConfig;
}

// ==================== Error Types ====================

export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

// ==================== Export All ====================

export type { Request, Response, NextFunction } from 'express';

