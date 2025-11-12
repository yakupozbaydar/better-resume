import 'dotenv/config';
import 'express-async-errors';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import { connectRedis } from './config/redis';
import logger from './config/logger';
import { errorHandler, notFound } from './middleware/errorHandler';
import { apiLimiter } from './middleware/rateLimiter';
import { authenticateToken } from './middleware/auth';

// Import routes
import authRoutes from './routes/auth.routes';
import jobRoutes from './routes/jobs.routes';
import cvRoutes from './routes/cv.routes';
import applicationRoutes from './routes/applications.routes';

const app = express();

// Security middleware (disabled for debugging)
// app.use(helmet());

// Request logging middleware (before everything else)
app.use((req, res, next) => {
  const originalJson = res.json;
  res.json = function(data: any) {
    logger.info(`[RESPONSE] ${req.method} ${req.path} - Status: ${res.statusCode}`);
    if (res.statusCode >= 400) {
      logger.error(`[ERROR_RESPONSE] ${req.method} ${req.path} - ${res.statusCode}: ${JSON.stringify(data).substring(0, 200)}`);
    }
    return originalJson.call(this, data);
  };
  next();
});

// CORS configuration
const corsOrigins = process.env.CORS_ORIGIN?.split(',').map(o => o.trim()) || ['http://localhost:3000'];
const allowAllOrigins = corsOrigins.includes('*');

const corsOptions = {
  origin: allowAllOrigins ? true : corsOrigins,
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
};

logger.info('CORS Origins Config:', { allowAllOrigins, corsOrigins: corsOrigins.join(', ') });
app.use(cors(corsOptions));

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Cookie parser
app.use(cookieParser());

// Compression
app.use(compression());

// Logging
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined', { stream: (logger as any).stream }));
}

// Rate limiting (enabled for security)
app.use('/api', apiLimiter);

// Static files
app.use('/uploads', express.static('uploads'));

// Health check
app.get('/health', (req, res) => {
  res.json({
    success: true,
    message: 'Server is healthy',
    timestamp: new Date().toISOString(),
  });
});

// Test endpoint
app.post('/test-pdf', (req, res) => {
  console.log('🔥 TEST PDF REQUEST RECEIVED');
  console.log('Body:', req.body);
  res.json({
    success: true,
    message: 'Test endpoint works',
    data: req.body,
  });
});

// API routes
const API_VERSION = process.env.API_VERSION || 'v1';
app.use(`/api/${API_VERSION}/auth`, authRoutes);
app.use(`/api/${API_VERSION}/jobs`, jobRoutes);
app.use(`/api/${API_VERSION}/cv`, cvRoutes);
app.use(`/api/${API_VERSION}/applications`, applicationRoutes);

// 404 handler
app.use(notFound);

// Error handler (must be last)
app.use(errorHandler);

// Graceful shutdown
let server: any;
const gracefulShutdown = async () => {
  logger.info('Received shutdown signal, closing server...');

  server.close(async () => {
    logger.info('HTTP server closed');

    // Close database connections
    const { closeConnection } = require('./db/client');
    try {
      await closeConnection();
      logger.info('Database connection closed');
      process.exit(0);
    } catch (error) {
      logger.error('Error during shutdown:', error);
      process.exit(1);
    }
  });

  // Force close after 10 seconds
  setTimeout(() => {
    logger.error('Forcing shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Connect to Redis
    await connectRedis();

    // Test database connection
    const { db, schema } = require('./db/client');
    // Skip table check - tables may not exist yet
    // await db.select().from(schema.users).limit(1);

    server = app.listen(PORT, () => {
      logger.info(`🚀 Server running on port ${PORT}`);
      logger.info(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`🔗 API: http://localhost:${PORT}/api/${API_VERSION}`);
    });

    // Make server available for graceful shutdown
    (global as any).server = server;

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Only start server if not in test mode
if (process.env.NODE_ENV !== 'test') {
  startServer();
}

export default app;

