const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { query, transaction } = require('../config/database');
const { cacheHelper } = require('../config/redis');
const logger = require('../config/logger');
const { AppError } = require('../middleware/errorHandler');

class AuthController {
  async register(req, res) {
    const { email, password, fullName } = req.body;

    try {
      // Check if user already exists
      const existingUser = await query(
        'SELECT id FROM users WHERE email = $1',
        [email]
      );

      if (existingUser.rows.length > 0) {
        throw new AppError('Email already registered', 400);
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const passwordHash = await bcrypt.hash(password, salt);

      // Create user in transaction
      const result = await transaction(async (client) => {
        // Insert user
        const userResult = await client.query(
          `INSERT INTO users (email, password_hash, full_name)
           VALUES ($1, $2, $3)
           RETURNING id, email, full_name, created_at`,
          [email, passwordHash, fullName]
        );

        const user = userResult.rows[0];

        // Create empty CV for user
        await client.query(
          'INSERT INTO user_cv (user_id) VALUES ($1)',
          [user.id]
        );

        return user;
      });

      // Generate tokens
      const accessToken = this.generateAccessToken(result.id);
      const refreshToken = this.generateRefreshToken(result.id);

      // Store refresh token
      await this.storeRefreshToken(result.id, refreshToken);

      // Log activity
      await this.logActivity(result.id, 'user_registered', req);

      logger.info('User registered successfully', { userId: result.id, email });

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          user: {
            id: result.id,
            email: result.email,
            fullName: result.full_name,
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

    try {
      // Find user
      const result = await query(
        'SELECT id, email, password_hash, full_name, is_active FROM users WHERE email = $1',
        [email]
      );

      if (result.rows.length === 0) {
        throw new AppError('Invalid credentials', 401);
      }

      const user = result.rows[0];

      if (!user.is_active) {
        throw new AppError('Account is deactivated', 403);
      }

      // Verify password
      const isValidPassword = await bcrypt.compare(password, user.password_hash);

      if (!isValidPassword) {
        throw new AppError('Invalid credentials', 401);
      }

      // Generate tokens
      const accessToken = this.generateAccessToken(user.id);
      const refreshToken = this.generateRefreshToken(user.id);

      // Store refresh token
      await this.storeRefreshToken(user.id, refreshToken);

      // Update last login
      await query(
        'UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = $1',
        [user.id]
      );

      // Log activity
      await this.logActivity(user.id, 'user_login', req);

      logger.info('User logged in successfully', { userId: user.id, email });

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: {
            id: user.id,
            email: user.email,
            fullName: user.full_name,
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
      const result = await query(
        `SELECT user_id FROM refresh_tokens 
         WHERE token = $1 AND expires_at > CURRENT_TIMESTAMP AND is_revoked = false`,
        [refreshToken]
      );

      if (result.rows.length === 0) {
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

    try {
      if (refreshToken) {
        // Revoke refresh token
        await query(
          'UPDATE refresh_tokens SET is_revoked = true WHERE token = $1',
          [refreshToken]
        );
      }

      // Clear user cache
      await cacheHelper.delPattern(`user:${req.user.id}:*`);

      // Log activity
      await this.logActivity(req.user.id, 'user_logout', req);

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
      const result = await query(
        `SELECT id, email, full_name, phone, avatar_url, created_at, last_login
         FROM users WHERE id = $1`,
        [req.user.id]
      );

      if (result.rows.length === 0) {
        throw new AppError('User not found', 404);
      }

      const user = result.rows[0];

      // Cache for 1 hour
      await cacheHelper.set(cacheKey, user, 3600);

      res.json({
        success: true,
        data: user,
      });
    } catch (error) {
      logger.error('Get profile error:', error);
      throw error;
    }
  }

  async updateProfile(req, res) {
    const { fullName, phone } = req.body;

    try {
      const result = await query(
        `UPDATE users 
         SET full_name = COALESCE($1, full_name),
             phone = COALESCE($2, phone),
             updated_at = CURRENT_TIMESTAMP
         WHERE id = $3
         RETURNING id, email, full_name, phone`,
        [fullName, phone, req.user.id]
      );

      // Clear cache
      await cacheHelper.del(`user:${req.user.id}:profile`);

      // Log activity
      await this.logActivity(req.user.id, 'profile_updated', req);

      logger.info('Profile updated', { userId: req.user.id });

      res.json({
        success: true,
        message: 'Profile updated successfully',
        data: result.rows[0],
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

    await query(
      `INSERT INTO refresh_tokens (user_id, token, expires_at)
       VALUES ($1, $2, $3)`,
      [userId, token, expiresAt]
    );
  }

  async logActivity(userId, action, req) {
    try {
      await query(
        `INSERT INTO activity_logs (user_id, action, ip_address, user_agent)
         VALUES ($1, $2, $3, $4)`,
        [
          userId,
          action,
          req.ip || req.connection.remoteAddress,
          req.get('user-agent'),
        ]
      );
    } catch (error) {
      logger.error('Failed to log activity:', error);
    }
  }
}

module.exports = new AuthController();
