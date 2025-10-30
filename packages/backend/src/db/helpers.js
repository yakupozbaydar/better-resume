const { eq, and, or, desc, asc, gt, gte, lt, lte } = require('drizzle-orm');
const logger = require('../config/logger');

/**
 * Drizzle Query Helpers
 * Common database operations using Drizzle ORM
 */

class DbHelpers {
  constructor(db, schema) {
    this.db = db;
    this.schema = schema;
  }

  /**
   * Find user by email
   */
  async getUserByEmail(email) {
    try {
      const users = await this.db
        .select()
        .from(this.schema.users)
        .where(eq(this.schema.users.email, email))
        .limit(1);

      return users[0] || null;
    } catch (error) {
      logger.error('Error finding user by email:', error);
      throw error;
    }
  }

  /**
   * Find user by ID
   */
  async getUserById(userId) {
    try {
      const users = await this.db
        .select()
        .from(this.schema.users)
        .where(eq(this.schema.users.id, userId))
        .limit(1);

      return users[0] || null;
    } catch (error) {
      logger.error('Error finding user by id:', error);
      throw error;
    }
  }

  /**
   * Create new user
   */
  async createUser(userData) {
    try {
      const result = await this.db
        .insert(this.schema.users)
        .values(userData)
        .returning();

      return result[0];
    } catch (error) {
      logger.error('Error creating user:', error);
      throw error;
    }
  }

  /**
   * Update user
   */
  async updateUser(userId, updates) {
    try {
      const result = await this.db
        .update(this.schema.users)
        .set(updates)
        .where(eq(this.schema.users.id, userId))
        .returning();

      return result[0];
    } catch (error) {
      logger.error('Error updating user:', error);
      throw error;
    }
  }

  /**
   * Get user CV
   */
  async getUserCv(userId) {
    try {
      const cvs = await this.db
        .select()
        .from(this.schema.userCv)
        .where(eq(this.schema.userCv.userId, userId))
        .limit(1);

      return cvs[0] || null;
    } catch (error) {
      logger.error('Error getting user CV:', error);
      throw error;
    }
  }

  /**
   * Create or update user CV
   */
  async upsertUserCv(userId, cvData) {
    try {
      // Check if CV exists
      const existing = await this.getUserCv(userId);

      if (existing) {
        const result = await this.db
          .update(this.schema.userCv)
          .set(cvData)
          .where(eq(this.schema.userCv.userId, userId))
          .returning();

        return result[0];
      } else {
        const result = await this.db
          .insert(this.schema.userCv)
          .values({ userId, ...cvData })
          .returning();

        return result[0];
      }
    } catch (error) {
      logger.error('Error upserting user CV:', error);
      throw error;
    }
  }

  /**
   * Create job listing
   */
  async createJobListing(jobData) {
    try {
      const result = await this.db
        .insert(this.schema.jobListings)
        .values(jobData)
        .returning();

      return result[0];
    } catch (error) {
      logger.error('Error creating job listing:', error);
      throw error;
    }
  }

  /**
   * Get job listing by ID
   */
  async getJobListing(jobId) {
    try {
      const jobs = await this.db
        .select()
        .from(this.schema.jobListings)
        .where(eq(this.schema.jobListings.id, jobId))
        .limit(1);

      return jobs[0] || null;
    } catch (error) {
      logger.error('Error getting job listing:', error);
      throw error;
    }
  }

  /**
   * Get user's job listings with pagination
   */
  async getUserJobListings(userId, filters = {}) {
    try {
      let query = this.db
        .select()
        .from(this.schema.jobListings)
        .where(eq(this.schema.jobListings.userId, userId));

      // Apply status filter
      if (filters.status) {
        query = query.where(
          eq(this.schema.jobListings.status, filters.status)
        );
      }

      // Apply platform filter
      if (filters.platform) {
        query = query.where(
          eq(this.schema.jobListings.sourcePlatform, filters.platform)
        );
      }

      // Pagination
      const limit = filters.limit || 20;
      const offset = ((filters.page || 1) - 1) * limit;

      const results = await query
        .orderBy(desc(this.schema.jobListings.createdAt))
        .limit(limit)
        .offset(offset);

      return results;
    } catch (error) {
      logger.error('Error getting user job listings:', error);
      throw error;
    }
  }

  /**
   * Update job listing
   */
  async updateJobListing(jobId, updates) {
    try {
      const result = await this.db
        .update(this.schema.jobListings)
        .set(updates)
        .where(eq(this.schema.jobListings.id, jobId))
        .returning();

      return result[0];
    } catch (error) {
      logger.error('Error updating job listing:', error);
      throw error;
    }
  }

  /**
   * Delete job listing
   */
  async deleteJobListing(jobId) {
    try {
      await this.db
        .delete(this.schema.jobListings)
        .where(eq(this.schema.jobListings.id, jobId));

      return true;
    } catch (error) {
      logger.error('Error deleting job listing:', error);
      throw error;
    }
  }

  /**
   * Get CV templates
   */
  async getCvTemplates(filters = {}) {
    try {
      let query = this.db
        .select()
        .from(this.schema.cvTemplates)
        .where(eq(this.schema.cvTemplates.isActive, true));

      // Filter by category
      if (filters.category) {
        query = query.where(
          eq(this.schema.cvTemplates.category, filters.category)
        );
      }

      const results = await query.orderBy(
        desc(this.schema.cvTemplates.createdAt)
      );

      return results;
    } catch (error) {
      logger.error('Error getting CV templates:', error);
      throw error;
    }
  }

  /**
   * Create CV version
   */
  async createCvVersion(cvData) {
    try {
      const result = await this.db
        .insert(this.schema.cvVersions)
        .values(cvData)
        .returning();

      return result[0];
    } catch (error) {
      logger.error('Error creating CV version:', error);
      throw error;
    }
  }

  /**
   * Create application
   */
  async createApplication(appData) {
    try {
      const result = await this.db
        .insert(this.schema.applications)
        .values(appData)
        .returning();

      return result[0];
    } catch (error) {
      logger.error('Error creating application:', error);
      throw error;
    }
  }

  /**
   * Get applications with pagination
   */
  async getApplications(userId, filters = {}) {
    try {
      let query = this.db
        .select()
        .from(this.schema.applications)
        .where(eq(this.schema.applications.userId, userId));

      // Apply status filter
      if (filters.status) {
        query = query.where(
          eq(this.schema.applications.status, filters.status)
        );
      }

      // Pagination
      const limit = filters.limit || 20;
      const offset = ((filters.page || 1) - 1) * limit;

      const results = await query
        .orderBy(desc(this.schema.applications.appliedDate))
        .limit(limit)
        .offset(offset);

      return results;
    } catch (error) {
      logger.error('Error getting applications:', error);
      throw error;
    }
  }

  /**
   * Log activity
   */
  async logActivity(userId, action, details = {}) {
    try {
      await this.db.insert(this.schema.activityLogs).values({
        userId,
        action,
        details,
      });
    } catch (error) {
      logger.error('Error logging activity:', error);
      // Don't throw for logging errors
    }
  }
}

module.exports = DbHelpers;
