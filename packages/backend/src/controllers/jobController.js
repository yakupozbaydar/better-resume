const { eq, and, desc } = require('drizzle-orm');
const { db, schema } = require('../db/client');
const DbHelpers = require('../db/helpers');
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
    const dbHelpers = new DbHelpers(db, schema);

    try {
      // Validate URL
      if (!this.isValidUrl(url)) {
        throw new AppError('Invalid URL provided', 400);
      }

      // Check if job already exists for this user
      const existingJobs = await db
        .select({ id: schema.jobListings.id })
        .from(schema.jobListings)
        .where(
          and(
            eq(schema.jobListings.userId, userId),
            eq(schema.jobListings.sourceUrl, url)
          )
        );

      if (existingJobs.length > 0) {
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
      const [jobListing] = await db
        .insert(schema.jobListings)
        .values({
          userId,
          sourceUrl: url,
          sourcePlatform: scrapedData.platform,
          title: scrapedData.title,
          company: scrapedData.company,
          location: scrapedData.location,
          jobType,
          workModel,
          salaryRange: salary
            ? `${salary.min}-${salary.max} ${salary.currency}`
            : null,
          salaryMin: salary?.min,
          salaryMax: salary?.max,
          currency: salary?.currency,
          rawDescription: scrapedData.description,
          parsedData: scrapedData,
        })
        .returning();

      // Add to queue for AI analysis (async)
      await addJobToQueue(jobListing.id, userId);

      logger.info('Job listing parsed and saved', {
        jobId: jobListing.id,
        userId,
        platform: scrapedData.platform,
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
    const dbHelpers = new DbHelpers(db, schema);

    try {
      // Get job listing
      const jobListing = await dbHelpers.getJobListing(id);

      if (!jobListing || jobListing.userId !== userId) {
        throw new AppError('Job listing not found', 404);
      }

      // Perform AI analysis
      const analysis = await aiAnalysisService.analyzeJobListing({
        title: jobListing.title,
        company: jobListing.company,
        location: jobListing.location,
        description: jobListing.rawDescription,
      });

      // Update job listing with analysis
      await db
        .update(schema.jobListings)
        .set({
          isAnalyzed: true,
          analysisResult: analysis,
          requirements: analysis.requirements || [],
          responsibilities: analysis.responsibilities || [],
          skillsRequired: analysis.skills_required || [],
          experienceLevel: analysis.experience_level,
          educationRequired: analysis.education_required,
          keywords: analysis.keywords || [],
        })
        .where(eq(schema.jobListings.id, id));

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
    } = req.query;

    try {
      // Use DbHelpers for pagination
      const jobs = await db
        .select()
        .from(schema.jobListings)
        .where(eq(schema.jobListings.userId, userId))
        .orderBy(desc(schema.jobListings.createdAt))
        .limit(limit)
        .offset(((page - 1) * limit));

      res.json({
        success: true,
        data: {
          jobs,
          pagination: {
            page: parseInt(page),
            limit: parseInt(limit),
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
    const dbHelpers = new DbHelpers(db, schema);

    try {
      // Try cache first
      const cacheKey = `job:${id}`;
      const cached = await cacheHelper.get(cacheKey);

      if (cached && cached.userId === userId) {
        return res.json({
          success: true,
          data: cached,
        });
      }

      const job = await dbHelpers.getJobListing(id);

      if (!job || job.userId !== userId) {
        throw new AppError('Job listing not found', 404);
      }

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
    const dbHelpers = new DbHelpers(db, schema);

    try {
      const job = await dbHelpers.getJobListing(id);

      if (!job || job.userId !== userId) {
        throw new AppError('Job listing not found', 404);
      }

      const updates = {};
      if (notes) updates.notes = notes;
      if (status) updates.status = status;

      const updatedJob = await dbHelpers.updateJobListing(id, updates);

      // Clear cache
      await cacheHelper.del(`job:${id}`);

      logger.info('Job listing updated', { jobId: id, userId });

      res.json({
        success: true,
        message: 'Job listing updated successfully',
        data: updatedJob,
      });
    } catch (error) {
      logger.error('Update job error:', error);
      throw error;
    }
  }

  async deleteJob(req, res) {
    const { id } = req.params;
    const userId = req.user.id;
    const dbHelpers = new DbHelpers(db, schema);

    try {
      const job = await dbHelpers.getJobListing(id);

      if (!job || job.userId !== userId) {
        throw new AppError('Job listing not found', 404);
      }

      await dbHelpers.deleteJobListing(id);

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
