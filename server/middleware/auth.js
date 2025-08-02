const jwt = require('jsonwebtoken');
// REMOVE THIS: const User = require('../models/User'); // We no longer import the model directly here
require('dotenv').config(); // Ensure dotenv is loaded for process.env.JWT_SECRET

// Helper to get models from req.db (consistent with routes)
const getModels = (req) => {
  if (!req.db || !req.db.User) {
    throw new Error('Database models not available on request object. Ensure Sequelize is properly initialized and attached to req.db.');
  }
  return { User: req.db.User };
};

// Verify JWT token and attach user to req
const authenticateToken = async (req, res, next) => {
  try {
    const { User } = getModels(req); // Access User model

    // Get token from cookie or Authorization header
    let token = req.cookies.token;

    if (!token) {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7);
      }
    }

    if (!token) {
      return res.status(401).json({ error: 'Access token required' });
    }

    // Verify token
    // The decoded payload should now contain `id`, `email`, `role`, `status`
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from database using Sequelize's findByPk
    // Ensure to exclude password, even if defaultScope is set, for explicit safety.
    const user = await User.findByPk(decoded.id, { // Use decoded.id (Sequelize PK)
      attributes: { exclude: ['password'] } // Explicitly exclude password from fetched user object
    });

    if (!user) {
      // If user is not found, token might be valid but user no longer exists
      return res.status(401).json({ error: 'User not found or account deactivated' });
    }

    // Add user to request object (as a plain object using toJSON)
    // This makes req.user a clean object without Sequelize instance methods/properties
    req.user = user.toJSON();
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ error: 'Invalid token' });
    } else if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ error: 'Token expired' });
    }

    console.error('Authentication error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
};

// Check if user is approved
const requireApproved = (req, res, next) => {
  // req.user is now a plain object due to .toJSON() in authenticateToken
  if (!req.user || req.user.status !== 'approved') {
    return res.status(403).json({
      error: 'Account not approved',
      status: req.user ? req.user.status : 'unknown'
    });
  }
  next();
};

// Check if user has required role
const requireRole = (roles) => {
  return (req, res, next) => {
    // req.user is a plain object
    if (!req.user || !roles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Insufficient permissions',
        required: roles,
        current: req.user ? req.user.role : 'none'
      });
    }
    next();
  };
};

// Check if user is super admin
const requireSuperAdmin = (req, res, next) => {
  // req.user is a plain object
  if (!req.user || req.user.role !== 'super_admin' || req.user.status !== 'approved') {
    return res.status(403).json({
      error: 'Super admin access required'
    });
  }
  next();
};

// Optional authentication (doesn't fail if no token)
const optionalAuth = async (req, res, next) => {
  try {
    const { User } = getModels(req); // Access User model

    let token = req.cookies.token;

    if (!token) {
      const authHeader = req.headers.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        token = authHeader.substring(7);
      }
    }

    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      // Fetch user, explicitly excluding password
      const user = await User.findByPk(decoded.id, {
        attributes: { exclude: ['password'] }
      });
      if (user) {
        req.user = user.toJSON(); // Attach as plain object
      }
    }

    next(); // Always call next, even if no token or user found
  } catch (error) {
    // For optionalAuth, we catch errors but still call next()
    // console.error('Optional authentication error:', error); // Log for debugging, but don't stop flow
    next();
  }
};

module.exports = {
  authenticateToken,
  requireApproved,
  requireRole,
  requireSuperAdmin,
  optionalAuth
};