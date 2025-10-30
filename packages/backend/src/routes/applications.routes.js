const express = require('express');
const router = express.Router();
const Joi = require('joi');
const applicationController = require('../controllers/applicationController');
const { authenticateToken } = require('../middleware/auth');
const { validate, validateParams, validateQuery, schemas } = require('../middleware/validation');
const { asyncHandler } = require('../middleware/errorHandler');

// Validation schemas
const createApplicationSchema = Joi.object({
  jobListingId: Joi.string().uuid().required(),
  cvVersionId: Joi.string().uuid(),
  appliedDate: Joi.date().iso(),
  notes: Joi.string().max(2000),
  priority: Joi.number().integer().min(1).max(5).default(3),
  contactPerson: Joi.string().max(255),
  contactEmail: Joi.string().email(),
  contactPhone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/),
});

const updateApplicationSchema = Joi.object({
  status: Joi.string().valid('pending', 'applied', 'interviewing', 'rejected', 'offer', 'accepted'),
  followUpDate: Joi.date().iso(),
  responseDate: Joi.date().iso(),
  interviewDates: Joi.array().items(Joi.date().iso()),
  rejectionReason: Joi.string().max(1000),
  offerDetails: Joi.object(),
  notes: Joi.string().max(2000),
  priority: Joi.number().integer().min(1).max(5),
  reminderDate: Joi.date().iso(),
  contactPerson: Joi.string().max(255),
  contactEmail: Joi.string().email(),
  contactPhone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/),
});

const getApplicationsQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
  status: Joi.string().valid('pending', 'applied', 'interviewing', 'rejected', 'offer', 'accepted'),
  priority: Joi.number().integer().min(1).max(5),
  sortBy: Joi.string().valid('applied_date', 'updated_at', 'priority', 'status').default('applied_date'),
  sortOrder: Joi.string().valid('asc', 'desc').default('desc'),
});

// Routes
router.post(
  '/',
  authenticateToken,
  validate(createApplicationSchema),
  asyncHandler(applicationController.createApplication.bind(applicationController))
);

router.get(
  '/',
  authenticateToken,
  validateQuery(getApplicationsQuerySchema),
  asyncHandler(applicationController.getApplications.bind(applicationController))
);

router.get(
  '/stats',
  authenticateToken,
  asyncHandler(applicationController.getStats.bind(applicationController))
);

router.get(
  '/:id',
  authenticateToken,
  validateParams(schemas.id),
  asyncHandler(applicationController.getApplicationById.bind(applicationController))
);

router.put(
  '/:id',
  authenticateToken,
  validateParams(schemas.id),
  validate(updateApplicationSchema),
  asyncHandler(applicationController.updateApplication.bind(applicationController))
);

router.delete(
  '/:id',
  authenticateToken,
  validateParams(schemas.id),
  asyncHandler(applicationController.deleteApplication.bind(applicationController))
);

module.exports = router;
