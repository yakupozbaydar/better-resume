const { query, transaction } = require('../config/database');
const { cacheHelper } = require('../config/redis');
const logger = require('../config/logger');
const { AppError } = require('../middleware/errorHandler');
const scraperService = require('../services/scraperService');
const aiAnalysisService = require('../services/aiAnalysisService');
const { addJobToQueue } = require('../queue/jobParser.queue');

class JobController {
  async parseJobUrl(req, res) {
    const { url } = req.body;
    const userId = req.user.id;

    try {
      // Validate URL
      if (!this.isValidUrl(url)) {
        throw new AppError('Invalid URL provided', 400);
      }

      // Check if job already exists for this user
      const existing = await query(
        'SELECT id FROM job_listings WHERE user_id = $1 AND source_url = $2',
        [userId, url]
      );

      if (existing.rows.length > 0) {
        throw new AppError('This job listing already exists', 400);
      }

      // Scrape the job listing
      const scrapedData = await scraperService.scrapeJobListing(url);

      // Extract additional info
      const salary = scraperService.extractSalary(
        scrapedData.description + ' ' + (scrapedData.salary || '')
      );
      const jobType = scraperService.detectJobType(scrapedData.description);
      const workModel = scraperService.detectWorkModel(scrapedData.description);

      // Save to database
      const result = await query(
        `INSERT INTO job_listings (
          user_id, source_url, source_platform, title, company, location,
          job_type, work_model, salary_range, salary_min, salary_max, currency,
          raw_description, parsed_data
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
        RETURNING *`,
        [
          userId,
          url,
          scrapedData.platform,
          scrapedData.title,
          scrapedData.company,
          scrapedData.location,
          jobType,
          workModel,
          salary ? `${salary.min}-${salary.max} ${salary.currency}` : null,
          salary?.min,
          salary?.max,
          salary?.currency,
          scrapedData.description,
          JSON.stringify(scrapedData),
        ]
      );

      const jobListing = result.rows[0];

      // Add to queue for AI analysis (async)
      await addJobToQueue(jobListing.id, userId);

      logger.info('Job listing parsed and saved', { 
        jobId: jobListing.id, 
        userId,
        platform: scrapedData.platform 
      });

      res.status(201).json({
        success: true,
        message: 'Job listing added successfully. Analysis in progress...',
        data: jobListing,
      });
    } catch (error) {
      logger.error('Parse job URL error:', error);
      throw error;
    }
  }

  async analyzeJob(req, res) {
    const { id } = req.params;
    const userId = req.user.id;

    try {
      // Get job listing
      const result = await query(
        'SELECT * FROM job_listings WHERE id = $1 AND user_id = $2',
        [id, userId]
      );

      if (result.rows.length === 0) {
        throw new AppError('Job listing not found', 404);
      }

      const jobListing = result.rows[0];

      // Perform AI analysis
      const analysis = await aiAnalysisService.analyzeJobListing({
        title: jobListing.title,
        company: jobListing.company,
        location: jobListing.location,
        description: jobListing.raw_description,
      });

      // Update job listing with analysis
      await query(
        `UPDATE job_listings 
         SET is_analyzed = true,
             analysis_result = $1,
             requirements = $2,
             responsibilities = $3,
             skills_required = $4,
             experience_level = $5,
             education_required = $6,
             keywords = $7,
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $8`,
        [
          JSON.stringify(analysis),
          JSON.stringify(analysis.requirements || []),
          JSON.stringify(analysis.responsibilities || []),
          JSON.stringify(analysis.skills_required || []),
          analysis.experience_level,
          analysis.education_required,
          JSON.stringify(analysis.keywords || []),
          id,
        ]
      );

      // Clear cache
      await cacheHelper.del(`job:${id}`);

      logger.info('Job listing analyzed', { jobId: id, userId });

      res.json({
        success: true,
        message: 'Job listing analyzed successfully',
        data: analysis,
      });
    } catch (error) {
      logger.error('Analyze job error:', error);
      throw error;
    }
  }

  async getJobs(req, res) {
    const userId = req.user.id;
    const {
      page = 1,
      limit = 20,
      status,
      platform,
      sortBy = 'created_at',
      sortOrder = 'desc',
    } = req.query;

    try {
      const offset = (page - 1) * limit;
      
      let whereConditions = ['user_id = $1'];
      let params = [userId];
      let paramCount = 1;

      if (status) {
        paramCount++;
        whereConditions.push(`status = $${paramCount}`);
        params.push(status);
      }

      if (platform) {
        paramCount++;
        whereConditions.push(`source_platform = $${paramCount}`);
        params.push(platform);
      }

      const whereClause = whereConditions.join(' AND ');

      // Get total count
      const countResult = await query(
        `SELECT COUNT(*) FROM job_listings WHERE ${whereClause}`,
        params
      );
      const totalCount = parseInt(countResult.rows[0].count);

      // Get jobs
      const result = await query(
        `SELECT 
          id, source_url, source_platform, title, company, location,
          job_type, work_model, salary_range, is_analyzed, status,
          created_at, updated_at
         FROM job_listings
         WHERE ${whereClause}
         ORDER BY ${sortBy} ${sortOrder}
         LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`,
        [...params, limit, offset]
      );

      res.json({
        success: true,
        data: {
          jobs: result.rows,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
            total: totalCount,
            totalPages: Math.ceil(totalCount / limit),
          },
        },
      });
    } catch (error) {
      logger.error('Get jobs error:', error);
      throw error;
    }
  }

  async getJobById(req, res) {
    const { id } = req.params;
    const userId = req.user.id;

    try {
      // Try cache first
      const cacheKey = `job:${id}`;
      const cached = await cacheHelper.get(cacheKey);

      if (cached && cached.user_id === userId) {
        return res.json({
          success: true,
          data: cached,
        });
      }

      const result = await query(
        'SELECT * FROM job_listings WHERE id = $1 AND user_id = $2',
        [id, userId]
      );

      if (result.rows.length === 0) {
        throw new AppError('Job listing not found', 404);
      }

      const job = result.rows[0];

      // Cache for 30 minutes
      await cacheHelper.set(cacheKey, job, 1800);

      res.json({
        success: true,
        data: job,
      });
    } catch (error) {
      logger.error('Get job by ID error:', error);
      throw error;
    }
  }

  async updateJob(req, res) {
    const { id } = req.params;
    const userId = req.user.id;
    const { notes, status } = req.body;

    try {
      const result = await query(
        `UPDATE job_listings 
         SET notes = COALESCE($1, notes),
             status = COALESCE($2, status),
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $3 AND user_id = $4
         RETURNING *`,
        [notes, status, id, userId]
      );

      if (result.rows.length === 0) {
        throw new AppError('Job listing not found', 404);
      }

      // Clear cache
      await cacheHelper.del(`job:${id}`);

      logger.info('Job listing updated', { jobId: id, userId });

      res.json({
        success: true,
        message: 'Job listing updated successfully',
        data: result.rows[0],
      });
    } catch (error) {
      logger.error('Update job error:', error);
      throw error;
    }
  }

  async deleteJob(req, res) {
    const { id } = req.params;
    const userId = req.user.id;

    try {
      const result = await query(
        'DELETE FROM job_listings WHERE id = $1 AND user_id = $2 RETURNING id',
        [id, userId]
      );

      if (result.rows.length === 0) {
        throw new AppError('Job listing not found', 404);
      }

      // Clear cache
      await cacheHelper.del(`job:${id}`);

      logger.info('Job listing deleted', { jobId: id, userId });

      res.json({
        success: true,
        message: 'Job listing deleted successfully',
      });
    } catch (error) {
      logger.error('Delete job error:', error);
      throw error;
    }
  }

  isValidUrl(url) {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }
}

module.exports = new JobController();
