/**
 * Database Schema Types
 * Type definitions for JSONB columns
 */

// Personal Info Type
export interface PersonalInfo {
  full_name?: string;
  email?: string;
  phone?: string;
  location?: string;
  linkedin?: string;
  github?: string;
  website?: string;
  [key: string]: any;
}

// Experience Entry
export interface Experience {
  company: string;
  position: string;
  location?: string;
  startDate: string;
  endDate?: string;
  current?: boolean;
  achievements?: string[];
  description?: string;
  technologies?: string[];
}

// Education Entry
export interface Education {
  institution: string;
  degree: string;
  field?: string;
  location?: string;
  startDate?: string;
  endDate?: string;
  gpa?: string;
  achievements?: string[];
  description?: string;
}

// Skill Entry
export interface Skill {
  name: string;
  level?: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  category?: string;
  yearsOfExperience?: number;
}

// Language Entry
export interface Language {
  name: string;
  proficiency: 'basic' | 'conversational' | 'professional' | 'native';
}

// Certification Entry
export interface Certification {
  name: string;
  issuer: string;
  issueDate?: string;
  expiryDate?: string;
  credentialId?: string;
  credentialUrl?: string;
}

// Project Entry
export interface Project {
  name: string;
  description?: string;
  role?: string;
  startDate?: string;
  endDate?: string;
  technologies?: string[];
  url?: string;
  highlights?: string[];
}

// Award Entry
export interface Award {
  title: string;
  issuer: string;
  date?: string;
  description?: string;
}

// Publication Entry
export interface Publication {
  title: string;
  publisher?: string;
  date?: string;
  url?: string;
  description?: string;
}

// Volunteering Entry
export interface Volunteering {
  organization: string;
  role: string;
  startDate?: string;
  endDate?: string;
  description?: string;
  achievements?: string[];
}

// Reference Entry
export interface Reference {
  name: string;
  position?: string;
  company?: string;
  email?: string;
  phone?: string;
  relationship?: string;
}

// Job Listing Parsed Data
export interface JobParsedData {
  rawText?: string;
  extractedInfo?: Record<string, any>;
  metadata?: Record<string, any>;
}

// Job Analysis Result
export interface JobAnalysisResult {
  requiredSkills?: string[];
  preferredSkills?: string[];
  experienceLevel?: string;
  educationLevel?: string;
  responsibilities?: string[];
  benefits?: string[];
  companyInfo?: Record<string, any>;
  matchingKeywords?: string[];
  score?: number;
}

// CV Version Modifications
export interface CVModifications {
  highlightedSkills?: string[];
  tailoredExperience?: Experience[];
  addedSections?: string[];
  removedSections?: string[];
  reorderedSections?: string[];
  customizations?: Record<string, any>;
}

// Application Offer Details
export interface OfferDetails {
  salary?: number;
  currency?: string;
  benefits?: string[];
  startDate?: string;
  equity?: string;
  bonus?: string;
  relocation?: boolean;
  remote?: boolean;
  otherDetails?: Record<string, any>;
}

// Activity Log Details
export interface ActivityLogDetails {
  action?: string;
  entityType?: string;
  entityId?: string;
  changes?: Record<string, any>;
  metadata?: Record<string, any>;
  [key: string]: any;
}

// Template Structure
export interface TemplateStructure {
  layout: 'single-column' | 'two-column' | 'modern' | 'classic';
  sections: string[];
  fonts: {
    primary: string;
    secondary?: string;
  };
  colors: {
    primary: string;
    secondary?: string;
    accent?: string;
    text?: string;
    background?: string;
  };
  spacing?: Record<string, number>;
  margins?: {
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
}

// Template Styling
export interface TemplateStyling {
  fontSize?: {
    body?: number;
    heading?: number;
    subheading?: number;
    name?: number;
  };
  spacing?: {
    section?: number;
    item?: number;
    line?: number;
  };
  margins?: {
    top?: number;
    bottom?: number;
    left?: number;
    right?: number;
  };
  colors?: Record<string, string>;
  fonts?: Record<string, string>;
}

// CV Data (for CV versions)
export interface CVData {
  personalInfo?: PersonalInfo;
  summary?: string;
  experience?: Experience[];
  education?: Education[];
  skills?: Skill[];
  languages?: Language[];
  certifications?: Certification[];
  projects?: Project[];
  awards?: Award[];
  publications?: Publication[];
  volunteering?: Volunteering[];
  references?: Reference[];
  hobbies?: string[];
  customSections?: Record<string, any>;
}

