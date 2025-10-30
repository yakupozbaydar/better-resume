const Bull = require('bull');
const { query } = require('../config/database');
const aiAnalysisService = require('../services/aiAnalysisService');
const logger = require('../config/logger');

const jobParserQueue = new Bull('job-parser', {
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD || undefined,
  },
});

// Process jobs
jobParserQueue.process(async (job) => {
  const { jobId, userId } = job.data;

  try {
    logger.info('Processing job analysis', { jobId, userId });

    // Get job listing
    const result = await query(
      'SELECT * FROM job_listings WHERE id = $1',
      [jobId]
    );

    if (result.rows.length === 0) {
      throw new Error('Job listing not found');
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
        jobId,
      ]
    );

    logger.info('Job analysis completed', { jobId });

    return { success: true, jobId, analysis };
  } catch (error) {
    logger.error('Job analysis failed', { jobId, error: error.message });
    throw error;
  }
});

// Event listeners
jobParserQueue.on('completed', (job, result) => {
  logger.info('Job analysis completed successfully', { 
    jobId: job.data.jobId,
    result 
  });
});

jobParserQueue.on('failed', (job, err) => {
  logger.error('Job analysis failed', { 
    jobId: job.data.jobId,
    error: err.message 
  });
});

jobParserQueue.on('error', (error) => {
  logger.error('Queue error:', error);
});

// Helper function to add job to queue
const addJobToQueue = async (jobId, userId) => {
  try {
    await jobParserQueue.add(
      { jobId, userId },
      {
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 5000,
        },
        removeOnComplete: true,
        removeOnFail: false,
      }
    );
    logger.info('Job added to analysis queue', { jobId });
  } catch (error) {
    logger.error('Failed to add job to queue', { jobId, error: error.message });
    throw error;
  }
};

module.exports = {
  jobParserQueue,
  addJobToQueue,
};
