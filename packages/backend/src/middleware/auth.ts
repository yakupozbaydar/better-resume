import jwt from 'jsonwebtoken';
import { query } from '../config/database';
import logger from '../config/logger';
import { Request, Response, NextFunction, AuthRequest, JwtPayload } from '../types';

export const authenticateToken = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Try to get token from Authorization header or cookies
    let token = null;
    const authHeader = req.headers['authorization'];

    if (authHeader && authHeader.startsWith('Bearer ')) {
      token = authHeader.split(' ')[1]; // Bearer TOKEN format
    } else if ((req as any).cookies && (req as any).cookies.accessToken) {
      token = (req as any).cookies.accessToken; // From HttpOnly cookie
    }

    if (!token) {
      res.status(401).json({
        success: false,
        message: 'Access token is required',
      });
      return;
    }

    jwt.verify(token, process.env.JWT_SECRET!, async (err, decoded) => {
      if (err) {
        logger.warn('Invalid token attempt:', { error: err.message });
        res.status(403).json({
          success: false,
          message: 'Invalid or expired token',
        });
        return;
      }

      const jwtDecoded = decoded as JwtPayload;

      // Check if user still exists and is active
      const result = await query(
        'SELECT id, email, full_name, is_active FROM users WHERE id = $1',
        [jwtDecoded.userId]
      );

      if (result.rows.length === 0) {
        res.status(404).json({
          success: false,
          message: 'User not found',
        });
        return;
      }

      const user = result.rows[0] as any;

      if (!user.is_active) {
        res.status(403).json({
          success: false,
          message: 'Account is deactivated',
        });
        return;
      }

      req.user = {
        id: user.id,
        email: user.email,
        fullName: user.full_name,
      };

      next();
    });
  } catch (error) {
    logger.error('Authentication error:', error);
    res.status(500).json({
      success: false,
      message: 'Authentication failed',
    });
  }
};

export const optionalAuth = async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    logger.info(`[optionalAuth] Path: ${req.path}, Has token: ${!!token}`);

    if (!token) {
      // Set a default user ID for unauthenticated requests
      req.user = {
        id: 'default-user',
        email: 'unauthenticated@betterresume.local',
        fullName: 'Anonymous User',
      };
      logger.info('[optionalAuth] No token, using default user');
      next();
      return;
    }

    jwt.verify(token, process.env.JWT_SECRET!, async (err, decoded) => {
      if (err) {
        logger.warn('[optionalAuth] Invalid token:', err.message);
        // Set a default user ID if token is invalid
        req.user = {
          id: 'default-user',
          email: 'unauthenticated@betterresume.local',
          fullName: 'Anonymous User',
        };
        next();
        return;
      }

      const jwtDecoded = decoded as JwtPayload;

      try {
        const result = await query(
          'SELECT id, email, full_name FROM users WHERE id = $1 AND is_active = true',
          [jwtDecoded.userId]
        );

        if (result.rows.length > 0) {
          const user = result.rows[0] as any;
          req.user = {
            id: user.id,
            email: user.email,
            fullName: user.full_name,
          };
          logger.info(`[optionalAuth] User found: ${user.email}`);
        } else {
          // Set a default user ID if user not found
          req.user = {
            id: 'default-user',
            email: 'unauthenticated@betterresume.local',
            fullName: 'Anonymous User',
          };
          logger.warn('[optionalAuth] User not found, using default');
        }
      } catch (dbError) {
        logger.error('[optionalAuth] Database error:', dbError instanceof Error ? dbError.message : 'Unknown error');
        req.user = {
          id: 'default-user',
          email: 'unauthenticated@betterresume.local',
          fullName: 'Anonymous User',
        };
      }

      next();
    });
  } catch (error) {
    logger.error('[optionalAuth] Outer error:', error instanceof Error ? error.message : 'Unknown error');
    // Set a default user ID on error
    req.user = {
      id: 'default-user',
      email: 'unauthenticated@betterresume.local',
      fullName: 'Anonymous User',
    };
    next();
  }
};

