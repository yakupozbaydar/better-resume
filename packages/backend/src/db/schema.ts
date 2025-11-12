import {
  pgTable,
  uuid,
  varchar,
  text,
  boolean,
  timestamp,
  jsonb,
  integer,
  numeric,
  date,
  index,
  uniqueIndex,
} from 'drizzle-orm/pg-core';
import type {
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
  JobAnalysisResult,
  TemplateStructure,
  TemplateStyling,
  CVData,
  CVModifications,
  OfferDetails,
  ActivityLogDetails,
} from './types';

/**
 * Users table
 * Stores user account information
 */
export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    email: varchar('email', { length: 255 }).notNull().unique(),
    passwordHash: varchar('password_hash', { length: 255 }).notNull(),
    fullName: varchar('full_name', { length: 255 }),
    phone: varchar('phone', { length: 50 }),
    avatarUrl: text('avatar_url'),
    isActive: boolean('is_active').default(true),
    isVerified: boolean('is_verified').default(false),
    verificationToken: varchar('verification_token', { length: 255 }),
    resetPasswordToken: varchar('reset_password_token', { length: 255 }),
    resetPasswordExpires: timestamp('reset_password_expires'),
    lastLogin: timestamp('last_login'),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
  },
  (table) => {
    return {
      emailIdx: index('idx_users_email').on(table.email),
    };
  }
);

/**
 * User CV table
 * Stores the base CV for each user (one per user)
 */
export const userCv = pgTable(
  'user_cv',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    personalInfo: jsonb('personal_info').$type<PersonalInfo>().default({}),
    summary: text('summary'),
    experience: jsonb('experience').$type<Experience[]>().default([]),
    education: jsonb('education').$type<Education[]>().default([]),
    skills: jsonb('skills').$type<Skill[]>().default([]),
    languages: jsonb('languages').$type<Language[]>().default([]),
    certifications: jsonb('certifications').$type<Certification[]>().default([]),
    projects: jsonb('projects').$type<Project[]>().default([]),
    awards: jsonb('awards').$type<Award[]>().default([]),
    publications: jsonb('publications').$type<Publication[]>().default([]),
    volunteering: jsonb('volunteering').$type<Volunteering[]>().default([]),
    hobbies: text('hobbies').array(),
    references: jsonb('references').$type<Reference[]>().default([]),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
  },
  (table) => {
    return {
      userIdUnique: uniqueIndex('unique_user_cv_user_id').on(table.userId),
    };
  }
);

/**
 * Job Listings table
 * Stores job listings from various sources
 */
export const jobListings = pgTable(
  'job_listings',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    sourceUrl: text('source_url').notNull(),
    sourcePlatform: varchar('source_platform', { length: 50 }),
    title: varchar('title', { length: 500 }),
    company: varchar('company', { length: 255 }),
    location: varchar('location', { length: 255 }),
    jobType: varchar('job_type', { length: 50 }),
    workModel: varchar('work_model', { length: 50 }),
    salaryRange: varchar('salary_range', { length: 100 }),
    salaryMin: numeric('salary_min', { precision: 12, scale: 2 }),
    salaryMax: numeric('salary_max', { precision: 12, scale: 2 }),
    currency: varchar('currency', { length: 10 }),
    rawDescription: text('raw_description'),
    parsedData: jsonb('parsed_data').$type<JobParsedData>().default({}),
    requirements: jsonb('requirements').$type<string[]>().default([]),
    responsibilities: jsonb('responsibilities').$type<string[]>().default([]),
    benefits: jsonb('benefits').$type<string[]>().default([]),
    skillsRequired: jsonb('skills_required').$type<string[]>().default([]),
    experienceLevel: varchar('experience_level', { length: 50 }),
    educationRequired: varchar('education_required', { length: 100 }),
    isAnalyzed: boolean('is_analyzed').default(false),
    analysisResult: jsonb('analysis_result').$type<JobAnalysisResult>().default({}),
    keywords: jsonb('keywords').$type<string[]>().default([]),
    postedDate: date('posted_date'),
    deadlineDate: date('deadline_date'),
    notes: text('notes'),
    status: varchar('status', { length: 50 }).default('saved'),
    isActive: boolean('is_active').default(true),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
  },
  (table) => {
    return {
      userIdIdx: index('idx_job_listings_user_id').on(table.userId),
      statusIdx: index('idx_job_listings_status').on(table.status),
      platformIdx: index('idx_job_listings_source_platform').on(
        table.sourcePlatform
      ),
    };
  }
);

/**
 * CV Templates table
 * Stores pre-designed CV templates
 */
export const cvTemplates = pgTable('cv_templates', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: varchar('name', { length: 255 }).notNull(),
  description: text('description'),
  category: varchar('category', { length: 50 }),
  previewImageUrl: text('preview_image_url'),
  templateStructure: jsonb('template_structure').$type<TemplateStructure>().notNull(),
  sectionsOrder: jsonb('sections_order').$type<string[]>().default([]),
  styling: jsonb('styling').$type<TemplateStyling>().default({}),
  isPremium: boolean('is_premium').default(false),
  isActive: boolean('is_active').default(true),
  usageCount: integer('usage_count').default(0),
  createdAt: timestamp('created_at').defaultNow(),
  updatedAt: timestamp('updated_at').defaultNow(),
});

/**
 * CV Versions table
 * Stores generated CV versions for specific jobs
 */
export const cvVersions = pgTable(
  'cv_versions',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    jobListingId: uuid('job_listing_id').references(() => jobListings.id, {
      onDelete: 'set null',
    }),
    templateId: uuid('template_id').references(() => cvTemplates.id, {
      onDelete: 'set null',
    }),
    title: varchar('title', { length: 255 }).notNull(),
    cvData: jsonb('cv_data').$type<CVData>().notNull(),
    matchScore: integer('match_score'),
    modifications: jsonb('modifications').$type<CVModifications>().default({}),
    missingSkills: jsonb('missing_skills').$type<string[]>().default([]),
    matchingSkills: jsonb('matching_skills').$type<string[]>().default([]),
    suggestions: jsonb('suggestions').$type<string[]>().default([]),
    fileUrl: text('file_url'),
    fileType: varchar('file_type', { length: 10 }),
    fileSize: integer('file_size'),
    isFinalized: boolean('is_finalized').default(false),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
  },
  (table) => {
    return {
      userIdIdx: index('idx_cv_versions_user_id').on(table.userId),
      jobListingIdIdx: index('idx_cv_versions_job_listing_id').on(
        table.jobListingId
      ),
    };
  }
);

/**
 * Applications table
 * Tracks job applications submitted by the user
 */
export const applications = pgTable(
  'applications',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    jobListingId: uuid('job_listing_id')
      .notNull()
      .references(() => jobListings.id, { onDelete: 'cascade' }),
    cvVersionId: uuid('cv_version_id').references(() => cvVersions.id, {
      onDelete: 'set null',
    }),
    status: varchar('status', { length: 50 }).default('pending'),
    appliedDate: date('applied_date'),
    followUpDate: date('follow_up_date'),
    responseDate: date('response_date'),
    interviewDates: jsonb('interview_dates').$type<string[]>().default([]),
    rejectionReason: text('rejection_reason'),
    offerDetails: jsonb('offer_details').$type<OfferDetails>().default({}),
    notes: text('notes'),
    priority: integer('priority').default(3),
    reminderDate: date('reminder_date'),
    contactPerson: varchar('contact_person', { length: 255 }),
    contactEmail: varchar('contact_email', { length: 255 }),
    contactPhone: varchar('contact_phone', { length: 50 }),
    createdAt: timestamp('created_at').defaultNow(),
    updatedAt: timestamp('updated_at').defaultNow(),
  },
  (table) => {
    return {
      userIdIdx: index('idx_applications_user_id').on(table.userId),
      statusIdx: index('idx_applications_status').on(table.status),
      appliedDateIdx: index('idx_applications_applied_date').on(
        table.appliedDate
      ),
    };
  }
);

/**
 * Refresh Tokens table
 * Stores JWT refresh tokens for authentication
 */
export const refreshTokens = pgTable(
  'refresh_tokens',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    token: varchar('token', { length: 500 }).notNull().unique(),
    expiresAt: timestamp('expires_at').notNull(),
    createdAt: timestamp('created_at').defaultNow(),
    isRevoked: boolean('is_revoked').default(false),
  },
  (table) => {
    return {
      userIdIdx: index('idx_refresh_tokens_user_id').on(table.userId),
      tokenIdx: index('idx_refresh_tokens_token').on(table.token),
    };
  }
);

/**
 * Activity Logs table
 * Audit trail for user actions
 */
export const activityLogs = pgTable(
  'activity_logs',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    action: varchar('action', { length: 100 }).notNull(),
    entityType: varchar('entity_type', { length: 50 }),
    entityId: uuid('entity_id'),
    details: jsonb('details').$type<ActivityLogDetails>().default({}),
    ipAddress: varchar('ip_address', { length: 45 }),
    userAgent: text('user_agent'),
    createdAt: timestamp('created_at').defaultNow(),
  },
  (table) => {
    return {
      userIdIdx: index('idx_activity_logs_user_id').on(table.userId),
      createdAtIdx: index('idx_activity_logs_created_at').on(table.createdAt),
    };
  }
);

/**
 * Notifications table
 * Stores user notifications
 */
export const notifications = pgTable(
  'notifications',
  {
    id: uuid('id').primaryKey().defaultRandom(),
    userId: uuid('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    title: varchar('title', { length: 255 }).notNull(),
    message: text('message').notNull(),
    type: varchar('type', { length: 50 }).notNull(),
    relatedEntityType: varchar('related_entity_type', { length: 50 }),
    relatedEntityId: uuid('related_entity_id'),
    isRead: boolean('is_read').default(false),
    readAt: timestamp('read_at'),
    createdAt: timestamp('created_at').defaultNow(),
  },
  (table) => {
    return {
      userIdIdx: index('idx_notifications_user_id').on(table.userId),
      isReadIdx: index('idx_notifications_is_read').on(table.isRead),
    };
  }
);

// Export schema
export const schema = {
  users,
  userCv,
  jobListings,
  cvTemplates,
  cvVersions,
  applications,
  refreshTokens,
  activityLogs,
  notifications,
};

