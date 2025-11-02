const express = require('express');
const router = express.Router();
const Joi = require('joi');
const multer = require('multer');
const cvController = require('../controllers/cvController');
const { validate, validateParams, validateQuery, schemas } = require('../middleware/validation');
const { aiLimiter } = require('../middleware/rateLimiter');
const { asyncHandler } = require('../middleware/errorHandler');

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/pdf') {
      cb(null, true);
    } else {
      cb(new Error('Only PDF files are allowed'), false);
    }
  },
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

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
  asyncHandler(cvController.getMyCV.bind(cvController))
);

router.put(
  '/my-cv',
  validate(updateCVSchema),
  asyncHandler(cvController.updateMyCV.bind(cvController))
);

router.post(
  '/generate',
  aiLimiter,
  validate(generateCVSchema),
  asyncHandler(cvController.generateCV.bind(cvController))
);

router.get(
  '/versions',
  validateQuery(getVersionsQuerySchema),
  asyncHandler(cvController.getCVVersions.bind(cvController))
);

router.get(
  '/versions/:id',
  validateParams(schemas.id),
  asyncHandler(cvController.getCVVersionById.bind(cvController))
);

router.get(
  '/export/:id',
  validateParams(schemas.id),
  validateQuery(exportQuerySchema),
  asyncHandler(cvController.exportCV.bind(cvController))
);

router.get(
  '/templates',
  asyncHandler(cvController.getTemplates.bind(cvController))
);

router.post(
  '/upload-pdf',
  aiLimiter,
  upload.single('file'),
  asyncHandler(cvController.uploadAndParsePDF.bind(cvController))
);

router.post(
  '/generate-pdf',
  validate(Joi.object({
    cvData: Joi.object().optional(),
    templateId: Joi.string().uuid().optional(),
  })),
  asyncHandler(cvController.generatePDFFromData.bind(cvController))
);

module.exports = router;
