import express from 'express';
import Joi from 'joi';
import authController from '../controllers/authController';
const { validate } = require('../middleware/validation');
const { authLimiter } = require('../middleware/rateLimiter');
import { asyncHandler } from '../middleware/errorHandler';

const router = express.Router();

// Validation schemas
const registerSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string()
    .min(6)
    .required()
    .messages({
      'string.min': 'Şifre en az 6 karakter olmalıdır',
    }),
  fullName: Joi.string().min(2).max(100).required(),
});

const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required(),
});

const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required(),
});

const updateProfileSchema = Joi.object({
  fullName: Joi.string().min(2).max(100),
  phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/),
});

// Routes
router.post(
  '/register',
  authLimiter,
  validate(registerSchema),
  asyncHandler(authController.register.bind(authController))
);

router.post(
  '/login',
  authLimiter,
  validate(loginSchema),
  asyncHandler(authController.login.bind(authController))
);

router.post(
  '/refresh',
  validate(refreshTokenSchema),
  asyncHandler(authController.refreshToken.bind(authController))
);

router.post(
  '/logout',
  asyncHandler(authController.logout.bind(authController))
);

router.get(
  '/profile',
  asyncHandler(authController.getProfile.bind(authController))
);

router.put(
  '/profile',
  validate(updateProfileSchema),
  asyncHandler(authController.updateProfile.bind(authController))
);

export default router;

