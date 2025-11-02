const jwt = require('jsonwebtoken');
const { query } = require('../config/database');
const logger = require('../config/logger');

const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Access token is required',
      });
    }

    jwt.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
      if (err) {
        logger.warn('Invalid token attempt:', { error: err.message });
        return res.status(403).json({
          success: false,
          message: 'Invalid or expired token',
        });
      }

      // Check if user still exists and is active
      const result = await query(
        'SELECT id, email, full_name, is_active FROM users WHERE id = $1',
        [decoded.userId]
      );

      if (result.rows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        });
      }

      const user = result.rows[0];

      if (!user.is_active) {
        return res.status(403).json({
          success: false,
          message: 'Account is deactivated',
        });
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
    return res.status(500).json({
      success: false,
      message: 'Authentication failed',
    });
  }
};

const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      // Set a default user ID for unauthenticated requests
      req.user = {
        id: 'default-user',
        email: 'unauthenticated@betterresume.local',
        fullName: 'Anonymous User',
      };
      return next();
    }

    jwt.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
      if (err) {
        // Set a default user ID if token is invalid
        req.user = {
          id: 'default-user',
          email: 'unauthenticated@betterresume.local',
          fullName: 'Anonymous User',
        };
        return next();
      }

      const result = await query(
        'SELECT id, email, full_name FROM users WHERE id = $1 AND is_active = true',
        [decoded.userId]
      );

      if (result.rows.length > 0) {
        const user = result.rows[0];
        req.user = {
          id: user.id,
          email: user.email,
          fullName: user.full_name,
        };
      } else {
        // Set a default user ID if user not found
        req.user = {
          id: 'default-user',
          email: 'unauthenticated@betterresume.local',
          fullName: 'Anonymous User',
        };
      }

      next();
    });
  } catch (error) {
    // Set a default user ID on error
    req.user = {
      id: 'default-user',
      email: 'unauthenticated@betterresume.local',
      fullName: 'Anonymous User',
    };
    next();
  }
};

module.exports = {
  authenticateToken,
  optionalAuth,
};
