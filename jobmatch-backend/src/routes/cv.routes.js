const express = require('express');
const router = express.Router();
const Joi = require('joi');
const cvController = require('../controllers/cvController');
const { authenticateToken } = require('../middleware/auth');
const { validate, validateParams, validateQuery, schemas } = require('../middleware/validation');
const { aiLimiter } = require('../middleware/rateLimiter');
const { asyncHandler } = require('../middleware/errorHandler');

// Validation schemas
const updateCVSchema = Joi.object({
  personal_info: Joi.object(),
  summary: Joi.string().max(2000),
  experience: Joi.array(),
  education: Joi.array(),
  skills: Joi.array(),
  languages: Joi.array(),
  certifications: Joi.array(),
  projects: Joi.array(),
  awards: Joi.array(),
  publications: Joi.array(),
  volunteering: Joi.array(),
  hobbies: Joi.array(),
  references: Joi.array(),
});

const generateCVSchema = Joi.object({
  jobListingId: Joi.string().uuid().required(),
  templateId: Joi.string().uuid(),
});

const exportQuerySchema = Joi.object({
  format: Joi.string().valid('pdf', 'docx').default('pdf'),
});

const getVersionsQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20),
});

// Routes
router.get(
  '/my-cv',
  authenticateToken,
  asyncHandler(cvController.getMyCV.bind(cvController))
);

router.put(
  '/my-cv',
  authenticateToken,
  validate(updateCVSchema),
  asyncHandler(cvController.updateMyCV.bind(cvController))
);

router.post(
  '/generate',
  authenticateToken,
  aiLimiter,
  validate(generateCVSchema),
  asyncHandler(cvController.generateCV.bind(cvController))
);

router.get(
  '/versions',
  authenticateToken,
  validateQuery(getVersionsQuerySchema),
  asyncHandler(cvController.getCVVersions.bind(cvController))
);

router.get(
  '/versions/:id',
  authenticateToken,
  validateParams(schemas.id),
  asyncHandler(cvController.getCVVersionById.bind(cvController))
);

router.get(
  '/export/:id',
  authenticateToken,
  validateParams(schemas.id),
  validateQuery(exportQuerySchema),
  asyncHandler(cvController.exportCV.bind(cvController))
);

router.get(
  '/templates',
  authenticateToken,
  asyncHandler(cvController.getTemplates.bind(cvController))
);

module.exports = router;
