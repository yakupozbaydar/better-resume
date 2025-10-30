const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { eq } = require('drizzle-orm');
const { db, schema } = require('../db/client');
const DbHelpers = require('../db/helpers');
const { cacheHelper } = require('../config/redis');
const logger = require('../config/logger');
const { AppError } = require('../middleware/errorHandler');

class AuthController {
  async register(req, res) {
    const { email, password, fullName } = req.body;
    const dbHelpers = new DbHelpers(db, schema);

    try {
      // Check if user already exists
      const existingUser = await dbHelpers.getUserByEmail(email);
      if (existingUser) {
        throw new AppError('Email already registered', 400);
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      // Create user and CV in transaction
      const user = await db.transaction(async (tx) => {
        // Insert user
        const [newUser] = await tx
          .insert(schema.users)
          .values({
            email,
            passwordHash,
            fullName,
          })
          .returning();

        // Create empty CV for user
        await tx.insert(schema.userCv).values({
          userId: newUser.id,
        });

        return newUser;
      });

      // Generate tokens
      const accessToken = this.generateAccessToken(user.id);
      const refreshToken = this.generateRefreshToken(user.id);

      // Store refresh token
      await this.storeRefreshToken(user.id, refreshToken);

      // Log activity
      await dbHelpers.logActivity(user.id, 'user_registered', {
        ipAddress: req.ip || req.connection.remoteAddress,
        userAgent: req.get('user-agent'),
      });

      logger.info('User registered successfully', { userId: user.id, email });

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          user: {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
          },
          accessToken,
          refreshToken,
        },
      });
    } catch (error) {
      logger.error('Registration error:', error);
      throw error;
    }
  }

  async login(req, res) {
    const { email, password } = req.body;
    const dbHelpers = new DbHelpers(db, schema);

    try {
      // Find user
      const user = await dbHelpers.getUserByEmail(email);

      if (!user) {
        throw new AppError('Invalid credentials', 401);
      }

      if (!user.isActive) {
        throw new AppError('Account is deactivated', 403);
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.passwordHash);

      if (!isValidPassword) {
        throw new AppError('Invalid credentials', 401);
      }

      // Generate tokens
      const accessToken = this.generateAccessToken(user.id);
      const refreshToken = this.generateRefreshToken(user.id);

      // Store refresh token
      await this.storeRefreshToken(user.id, refreshToken);

      // Update last login
      await dbHelpers.updateUser(user.id, {
        lastLogin: new Date(),
      });

      // Log activity
      await dbHelpers.logActivity(user.id, 'user_login', {
        ipAddress: req.ip || req.connection.remoteAddress,
        userAgent: req.get('user-agent'),
      });

      logger.info('User logged in successfully', { userId: user.id, email });

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
          },
          accessToken,
          refreshToken,
        },
      });
    } catch (error) {
      logger.error('Login error:', error);
      throw error;
    }
  }

  async refreshToken(req, res) {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      throw new AppError('Refresh token is required', 400);
    }

    try {
      // Verify refresh token
      const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);

      // Check if token exists in database and not revoked
      const tokens = await db
        .select({ userId: schema.refreshTokens.userId })
        .from(schema.refreshTokens)
        .where(
          eq(schema.refreshTokens.token, refreshToken),
          eq(schema.refreshTokens.isRevoked, false)
        );

      if (!tokens || tokens.length === 0) {
        throw new AppError('Invalid refresh token', 401);
      }

      // Generate new access token
      const accessToken = this.generateAccessToken(decoded.userId);

      res.json({
        success: true,
        data: {
          accessToken,
        },
      });
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw new AppError('Refresh token expired', 401);
      }
      throw error;
    }
  }

  async logout(req, res) {
    const { refreshToken } = req.body;
    const dbHelpers = new DbHelpers(db, schema);

    try {
      if (refreshToken) {
        // Revoke refresh token
        await db
          .update(schema.refreshTokens)
          .set({ isRevoked: true })
          .where(eq(schema.refreshTokens.token, refreshToken));
      }

      // Clear user cache
      await cacheHelper.delPattern(`user:${req.user.id}:*`);

      // Log activity
      await dbHelpers.logActivity(req.user.id, 'user_logout', {
        ipAddress: req.ip || req.connection.remoteAddress,
        userAgent: req.get('user-agent'),
      });

      logger.info('User logged out', { userId: req.user.id });

      res.json({
        success: true,
        message: 'Logout successful',
      });
    } catch (error) {
      logger.error('Logout error:', error);
      throw error;
    }
  }

  async getProfile(req, res) {
    const dbHelpers = new DbHelpers(db, schema);

    try {
      // Try cache first
      const cacheKey = `user:${req.user.id}:profile`;
      const cached = await cacheHelper.get(cacheKey);

      if (cached) {
        return res.json({
          success: true,
          data: cached,
        });
      }

      // Get from database
      const user = await dbHelpers.getUserById(req.user.id);

      if (!user) {
        throw new AppError('User not found', 404);
      }

      const userData = {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        phone: user.phone,
        avatarUrl: user.avatarUrl,
        createdAt: user.createdAt,
        lastLogin: user.lastLogin,
      };

      // Cache for 1 hour
      await cacheHelper.set(cacheKey, userData, 3600);

      res.json({
        success: true,
        data: userData,
      });
    } catch (error) {
      logger.error('Get profile error:', error);
      throw error;
    }
  }

  async updateProfile(req, res) {
    const { fullName, phone } = req.body;
    const dbHelpers = new DbHelpers(db, schema);

    try {
      const updates = {};
      if (fullName) updates.fullName = fullName;
      if (phone) updates.phone = phone;

      const user = await dbHelpers.updateUser(req.user.id, updates);

      // Clear cache
      await cacheHelper.del(`user:${req.user.id}:profile`);

      // Log activity
      await dbHelpers.logActivity(req.user.id, 'profile_updated', {
        ipAddress: req.ip || req.connection.remoteAddress,
        userAgent: req.get('user-agent'),
        changes: updates,
      });

      logger.info('Profile updated', { userId: req.user.id });

      res.json({
        success: true,
        message: 'Profile updated successfully',
        data: {
          id: user.id,
          email: user.email,
          fullName: user.fullName,
          phone: user.phone,
        },
      });
    } catch (error) {
      logger.error('Update profile error:', error);
      throw error;
    }
  }

  // Helper methods
  generateAccessToken(userId) {
    return jwt.sign({ userId }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRES_IN || '1h',
    });
  }

  generateRefreshToken(userId) {
    return jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET, {
      expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
    });
  }

  async storeRefreshToken(userId, token) {
    const expiresIn = 7 * 24 * 60 * 60 * 1000; // 7 days
    const expiresAt = new Date(Date.now() + expiresIn);

    await db.insert(schema.refreshTokens).values({
      userId,
      token,
      expiresAt,
    });
  }
}

module.exports = new AuthController();
