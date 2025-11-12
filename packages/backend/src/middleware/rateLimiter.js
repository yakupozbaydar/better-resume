const rateLimit = require('express-rate-limit');
const { redisClient } = require('../config/redis');

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
  message: {
    success: false,
    message: 'Too many requests, please try again later.',
  },
  standardHeaders: true,
  legacyHeaders: false,
  // Use Redis for distributed rate limiting
  store: redisClient.isOpen ? {
    incr: async (key) => {
      const current = await redisClient.incr(key);
      if (current === 1) {
        await redisClient.expire(key, 15 * 60); // 15 minutes
      }
      return current;
    },
    decrement: async (key) => {
      return await redisClient.decr(key);
    },
    resetKey: async (key) => {
      return await redisClient.del(key);
    },
  } : undefined,
});

// Strict limiter for auth endpoints
// Development mode'da daha gevişlemeyi sağlayıp production'da sıkılaştırılabilir
const authLimiter = rateLimit({
  windowMs: process.env.NODE_ENV === 'development' ? 60 * 1000 : 15 * 60 * 1000, // 1 min (dev) / 15 min (prod)
  max: process.env.NODE_ENV === 'development' ? 50 : 5, // 50 requests/min (dev) / 5 per 15min (prod)
  message: {
    success: false,
    message: 'Too many authentication attempts, please try again later.',
  },
  skipSuccessfulRequests: false, // Count successful requests too
  skip: (req) => {
    // Skip rate limiting for localhost in development (exact match only)
    if (process.env.NODE_ENV === 'development') {
      return req.ip === '::1' || req.ip === '127.0.0.1';
    }
    return false;
  },
});

// Limiter for scraping endpoints (more restrictive)
const scrapeLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 20, // 20 scrapes per hour
  message: {
    success: false,
    message: 'Scraping limit exceeded. Please try again later.',
  },
});

// Limiter for AI analysis (expensive operations)
const aiLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 30, // 30 AI requests per hour
  message: {
    success: false,
    message: 'AI analysis limit exceeded. Please try again later.',
  },
});

module.exports = {
  apiLimiter,
  authLimiter,
  scrapeLimiter,
  aiLimiter,
};
