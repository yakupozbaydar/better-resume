const { query } = require('../config/database');
const { cacheHelper } = require('../config/redis');
const logger = require('../config/logger');
const { AppError } = require('../middleware/errorHandler');

class ApplicationController {
  async createApplication(req, res) {
    const userId = req.user.id;
    const {
      jobListingId,
      cvVersionId,
      appliedDate,
      notes,
      priority,
      contactPerson,
      contactEmail,
      contactPhone,
    } = req.body;

    try {
      // Verify job listing belongs to user
      const jobCheck = await query(
        'SELECT id FROM job_listings WHERE id = $1 AND user_id = $2',
        [jobListingId, userId]
      );

      if (jobCheck.rows.length === 0) {
        throw new AppError('Job listing not found', 404);
      }

      // Verify CV version belongs to user if provided
      if (cvVersionId) {
        const cvCheck = await query(
          'SELECT id FROM cv_versions WHERE id = $1 AND user_id = $2',
          [cvVersionId, userId]
        );

        if (cvCheck.rows.length === 0) {
          throw new AppError('CV version not found', 404);
        }
      }

      // Create application
      const result = await query(
        `INSERT INTO applications (
          user_id, job_listing_id, cv_version_id, applied_date,
          notes, priority, contact_person, contact_email, contact_phone
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *`,
        [
          userId,
          jobListingId,
          cvVersionId,
          appliedDate || new Date(),
          notes,
          priority || 3,
          contactPerson,
          contactEmail,
          contactPhone,
        ]
      );

      // Update job listing status
      await query(
        "UPDATE job_listings SET status = 'applied' WHERE id = $1",
        [jobListingId]
      );

      logger.info('Application created', { 
        applicationId: result.rows[0].id, 
        userId 
      });

      res.status(201).json({
        success: true,
        message: 'Application created successfully',
        data: result.rows[0],
      });
    } catch (error) {
      logger.error('Create application error:', error);
      throw error;
    }
  }

  async getApplications(req, res) {
    const userId = req.user.id;
    const {
      page = 1,
      limit = 20,
      status,
      priority,
      sortBy = 'applied_date',
      sortOrder = 'desc',
    } = req.query;

    try {
      const offset = (page - 1) * limit;
      
      let whereConditions = ['a.user_id = $1'];
      let params = [userId];
      let paramCount = 1;

      if (status) {
        paramCount++;
        whereConditions.push(`a.status = $${paramCount}`);
        params.push(status);
      }

      if (priority) {
        paramCount++;
        whereConditions.push(`a.priority = $${paramCount}`);
        params.push(parseInt(priority));
      }

      const whereClause = whereConditions.join(' AND ');

      // Get total count
      const countResult = await query(
        `SELECT COUNT(*) FROM applications a WHERE ${whereClause}`,
        params
      );
      const totalCount = parseInt(countResult.rows[0].count);

      // Get applications with job details
      const result = await query(
        `SELECT 
          a.*,
          j.title as job_title,
          j.company,
          j.location,
          j.source_platform
         FROM applications a
         INNER JOIN job_listings j ON a.job_listing_id = j.id
         WHERE ${whereClause}
         ORDER BY a.${sortBy} ${sortOrder}
         LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`,
        [...params, limit, offset]
      );

      res.json({
        success: true,
        data: {
          applications: result.rows,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total: totalCount,
            totalPages: Math.ceil(totalCount / limit),
          },
        },
      });
    } catch (error) {
      logger.error('Get applications error:', error);
      throw error;
    }
  }

  async getApplicationById(req, res) {
    const { id } = req.params;
    const userId = req.user.id;

    try {
      const result = await query(
        `SELECT 
          a.*,
          j.title as job_title,
          j.company,
          j.location,
          j.source_url,
          j.source_platform,
          cv.title as cv_title
         FROM applications a
         INNER JOIN job_listings j ON a.job_listing_id = j.id
         LEFT JOIN cv_versions cv ON a.cv_version_id = cv.id
         WHERE a.id = $1 AND a.user_id = $2`,
        [id, userId]
      );

      if (result.rows.length === 0) {
        throw new AppError('Application not found', 404);
      }

      res.json({
        success: true,
        data: result.rows[0],
      });
    } catch (error) {
      logger.error('Get application error:', error);
      throw error;
    }
  }

  async updateApplication(req, res) {
    const { id } = req.params;
    const userId = req.user.id;
    const {
      status,
      followUpDate,
      responseDate,
      interviewDates,
      rejectionReason,
      offerDetails,
      notes,
      priority,
      reminderDate,
      contactPerson,
      contactEmail,
      contactPhone,
    } = req.body;

    try {
      const result = await query(
        `UPDATE applications SET
          status = COALESCE($1, status),
          follow_up_date = COALESCE($2, follow_up_date),
          response_date = COALESCE($3, response_date),
          interview_dates = COALESCE($4, interview_dates),
          rejection_reason = COALESCE($5, rejection_reason),
          offer_details = COALESCE($6, offer_details),
          notes = COALESCE($7, notes),
          priority = COALESCE($8, priority),
          reminder_date = COALESCE($9, reminder_date),
          contact_person = COALESCE($10, contact_person),
          contact_email = COALESCE($11, contact_email),
          contact_phone = COALESCE($12, contact_phone),
          updated_at = CURRENT_TIMESTAMP
         WHERE id = $13 AND user_id = $14
         RETURNING *`,
        [
          status,
          followUpDate,
          responseDate,
          interviewDates ? JSON.stringify(interviewDates) : null,
          rejectionReason,
          offerDetails ? JSON.stringify(offerDetails) : null,
          notes,
          priority,
          reminderDate,
          contactPerson,
          contactEmail,
          contactPhone,
          id,
          userId,
        ]
      );

      if (result.rows.length === 0) {
        throw new AppError('Application not found', 404);
      }

      logger.info('Application updated', { applicationId: id, userId });

      res.json({
        success: true,
        message: 'Application updated successfully',
        data: result.rows[0],
      });
    } catch (error) {
      logger.error('Update application error:', error);
      throw error;
    }
  }

  async deleteApplication(req, res) {
    const { id } = req.params;
    const userId = req.user.id;

    try {
      const result = await query(
        'DELETE FROM applications WHERE id = $1 AND user_id = $2 RETURNING id',
        [id, userId]
      );

      if (result.rows.length === 0) {
        throw new AppError('Application not found', 404);
      }

      logger.info('Application deleted', { applicationId: id, userId });

      res.json({
        success: true,
        message: 'Application deleted successfully',
      });
    } catch (error) {
      logger.error('Delete application error:', error);
      throw error;
    }
  }

  async getStats(req, res) {
    const userId = req.user.id;

    try {
      // Get statistics
      const stats = await query(
        `SELECT 
          COUNT(*) as total_applications,
          COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending,
          COUNT(CASE WHEN status = 'applied' THEN 1 END) as applied,
          COUNT(CASE WHEN status = 'interviewing' THEN 1 END) as interviewing,
          COUNT(CASE WHEN status = 'offer' THEN 1 END) as offer,
          COUNT(CASE WHEN status = 'accepted' THEN 1 END) as accepted,
          COUNT(CASE WHEN status = 'rejected' THEN 1 END) as rejected,
          AVG(CASE WHEN response_date IS NOT NULL AND applied_date IS NOT NULL 
              THEN EXTRACT(DAY FROM (response_date - applied_date)) 
              END) as avg_response_time_days
         FROM applications
         WHERE user_id = $1`,
        [userId]
      );

      // Get recent activity
      const recentActivity = await query(
        `SELECT 
          a.id,
          a.status,
          a.updated_at,
          j.title as job_title,
          j.company
         FROM applications a
         INNER JOIN job_listings j ON a.job_listing_id = j.id
         WHERE a.user_id = $1
         ORDER BY a.updated_at DESC
         LIMIT 5`,
        [userId]
      );

      // Get upcoming reminders
      const upcomingReminders = await query(
        `SELECT 
          a.id,
          a.reminder_date,
          j.title as job_title,
          j.company
         FROM applications a
         INNER JOIN job_listings j ON a.job_listing_id = j.id
         WHERE a.user_id = $1 
           AND a.reminder_date IS NOT NULL 
           AND a.reminder_date >= CURRENT_DATE
         ORDER BY a.reminder_date ASC
         LIMIT 5`,
        [userId]
      );

      res.json({
        success: true,
        data: {
          statistics: stats.rows[0],
          recentActivity: recentActivity.rows,
          upcomingReminders: upcomingReminders.rows,
        },
      });
    } catch (error) {
      logger.error('Get stats error:', error);
      throw error;
    }
  }
}

module.exports = new ApplicationController();
