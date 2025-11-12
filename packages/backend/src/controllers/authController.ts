import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { eq, and } from 'drizzle-orm';
import { db, schema } from '../db/client';
import DbHelpers from '../db/helpers';
import { cacheHelper } from '../config/redis';
import logger from '../config/logger';
import { AppError } from '../middleware/errorHandler';
import { Request, Response, AuthRequest, JwtPayload } from '../types';

interface RegisterRequest {
  email: string;
  password: string;
  fullName: string;
}

interface LoginRequest {
  email: string;
  password: string;
}

interface UpdateProfileRequest {
  fullName?: string;
  phone?: string;
}

class AuthController {
  async register(req: Request, res: Response): Promise<void> {
    const { email, password, fullName } = req.body as RegisterRequest;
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
        ipAddress: req.ip || (req.connection as any)?.remoteAddress,
        userAgent: req.get('user-agent'),
      });

      logger.info('User registered successfully', { userId: user.id, email });

      // Set tokens in HttpOnly cookies
      res.cookie('accessToken', accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 60 * 60 * 1000, // 1 hour
      });

      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      res.status(201).json({
        success: true,
        message: 'User registered successfully',
        data: {
          user: {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
          },
        },
      });
    } catch (error) {
      logger.error('Registration error:', error);
      throw error;
    }
  }

  async login(req: Request, res: Response): Promise<void> {
    const { email, password } = req.body as LoginRequest;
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
      const isValidPassword = await bcrypt.compare(password, user.passwordHash || '');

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
        ipAddress: req.ip || (req.connection as any)?.remoteAddress,
        userAgent: req.get('user-agent'),
      });

      logger.info('User logged in successfully', { userId: user.id, email });

      // Set tokens in HttpOnly cookies
      res.cookie('accessToken', accessToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 60 * 60 * 1000, // 1 hour
      });

      res.cookie('refreshToken', refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      });

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: {
            id: user.id,
            email: user.email,
            fullName: user.fullName,
          },
        },
      });
    } catch (error) {
      logger.error('Login error:', error);
      throw error;
    }
  }

  async refreshToken(req: Request, res: Response): Promise<void> {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      throw new AppError('Refresh token is required', 400);
    }

    try {
      // Verify refresh token
      const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as JwtPayload;

      // Check if token exists in database and not revoked
      const tokens = await db
        .select({ userId: schema.refreshTokens.userId })
        .from(schema.refreshTokens)
        .where(
          and(
            eq(schema.refreshTokens.token, refreshToken),
            eq(schema.refreshTokens.isRevoked, false)
          )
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
      if (error instanceof Error && error.name === 'TokenExpiredError') {
        throw new AppError('Refresh token expired', 401);
      }
      throw error;
    }
  }

  async logout(req: AuthRequest, res: Response): Promise<void> {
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
      await cacheHelper.delPattern(`user:${req.user!.id}:*`);

      // Log activity
      await dbHelpers.logActivity(req.user!.id, 'user_logout', {
        ipAddress: req.ip || (req.connection as any)?.remoteAddress,
        userAgent: req.get('user-agent'),
      });

      logger.info('User logged out', { userId: req.user!.id });

      res.json({
        success: true,
        message: 'Logout successful',
      });
    } catch (error) {
      logger.error('Logout error:', error);
      throw error;
    }
  }

  async getProfile(req: AuthRequest, res: Response): Promise<void> {
    const dbHelpers = new DbHelpers(db, schema);

    try {
      // Try cache first
      const cacheKey = `user:${req.user!.id}:profile`;
      const cached = await cacheHelper.get(cacheKey);

      if (cached) {
        res.json({
          success: true,
          data: cached,
        });
        return;
      }

      // Get from database
      const user = await dbHelpers.getUserById(req.user!.id);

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

  async updateProfile(req: AuthRequest, res: Response): Promise<void> {
    const { fullName, phone } = req.body as UpdateProfileRequest;
    const dbHelpers = new DbHelpers(db, schema);

    try {
      const updates: Partial<UpdateProfileRequest> = {};
      if (fullName) updates.fullName = fullName;
      if (phone) updates.phone = phone;

      const user = await dbHelpers.updateUser(req.user!.id, updates);

      // Clear cache
      await cacheHelper.del(`user:${req.user!.id}:profile`);

      // Log activity
      await dbHelpers.logActivity(req.user!.id, 'profile_updated', {
        ipAddress: req.ip || (req.connection as any)?.remoteAddress,
        userAgent: req.get('user-agent'),
        changes: updates,
      });

      logger.info('Profile updated', { userId: req.user!.id });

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
  private generateAccessToken(userId: string): string {
    return jwt.sign({ userId }, process.env.JWT_SECRET!, {
      expiresIn: (process.env.JWT_EXPIRES_IN || '1h') as string,
    } as jwt.SignOptions);
  }

  private generateRefreshToken(userId: string): string {
    return jwt.sign({ userId }, process.env.JWT_REFRESH_SECRET!, {
      expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN || '7d') as string,
    } as jwt.SignOptions);
  }

  private async storeRefreshToken(userId: string, token: string): Promise<void> {
    const expiresIn = 7 * 24 * 60 * 60 * 1000; // 7 days
    const expiresAt = new Date(Date.now() + expiresIn);

    await db.insert(schema.refreshTokens).values({
      userId,
      token,
      expiresAt,
    });
  }
}

export default new AuthController();

