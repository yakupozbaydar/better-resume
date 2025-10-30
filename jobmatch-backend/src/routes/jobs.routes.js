const express = require('express');
const router = express.Router();
const Joi = require('joi');
const jobController = require('../controllers/jobController');
const { authenticateToken } = require('../middleware/auth');
const { validate, validateParams, validateQuery, schemas } = require('../middleware/validation');
const { scrapeLimiter, aiLimiter } = require('../middleware/rateLimiter');
const { asyncHandler } = require('../middleware/errorHandler');

// Validation schemas
const parseJobSchema = Joi.object({
  url: Joi.string().uri().required(),
});

const updateJobSchema = Joi.object({
  notes: Joi.string().max(2000).allow(''),
  status: Joi.string().valid('saved', 'applied', 'interviewing', 'rejected', 'offer', 'accepted'),
});

const getJobsQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  status: Joi.string().valid('saved', 'applied', 'interviewing', 'rejected', 'offer', 'accepted'),
  platform: Joi.string(),
  sortBy: Joi.string().valid('created_at', 'updated_at', 'title', 'company').default('created_at'),
  sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
});

// Routes
router.post(
  '/parse',
  authenticateToken,
  scrapeLimiter,
  validate(parseJobSchema),
  asyncHandler(jobController.parseJobUrl.bind(jobController))
);

router.post(
  '/:id/analyze',
  authenticateToken,
  aiLimiter,
  validateParams(schemas.id),
  asyncHandler(jobController.analyzeJob.bind(jobController))
);

router.get(
  '/',
  authenticateToken,
  validateQuery(getJobsQuerySchema),
  asyncHandler(jobController.getJobs.bind(jobController))
);

router.get(
  '/:id',
  authenticateToken,
  validateParams(schemas.id),
  asyncHandler(jobController.getJobById.bind(jobController))
);

router.put(
  '/:id',
  authenticateToken,
  validateParams(schemas.id),
  validate(updateJobSchema),
  asyncHandler(jobController.updateJob.bind(jobController))
);

router.delete(
  '/:id',
  authenticateToken,
  validateParams(schemas.id),
  asyncHandler(jobController.deleteJob.bind(jobController))
);

module.exports = router;
