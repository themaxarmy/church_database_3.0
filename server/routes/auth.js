const express = require('express');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
// REMOVE THIS: const User = require('../models/User'); // We no longer import the model directly here

const { authenticateToken } = require('../middleware/auth'); // Keep this
require('dotenv').config(); // Ensure dotenv is loaded for process.env variables

const router = express.Router();

// Helper to get models from req.db (same as in records.js)
const getModels = (req) => {
  if (!req.db || !req.db.User) {
    throw new Error('Database models not available on request object. Ensure Sequelize is properly initialized and attached to req.db.');
  }
  return { User: req.db.User };
};

// Generate JWT token
// Ensure your JWT payload uses `id` for Sequelize models, not `userId` or `_id`
const generateToken = (user) => { // Pass the full user object to include more data in token
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role, status: user.status }, // Include id, email, role, status
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' } // Use environment variable for expiry
  );
};

// Set token cookie
const setTokenCookie = (res, token) => {
  res.cookie('token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production', // Set to true in production
    sameSite: 'strict', // Consider 'Lax' if cross-site navigation issues occur, but 'Strict' is more secure
    maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days in milliseconds
  });
};

// Sign up
router.post('/signup', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { User } = getModels(req); // Access User model from req.db

    const { email, password } = req.body;

    // Check if user already exists
    // User.findByEmail should already be defined as a static method on your Sequelize User model
    const existingUser = await User.findByEmail(email);
    if (existingUser) {
      return res.status(409).json({ error: 'User already exists' }); // Use 409 Conflict for existing resource
    }

    // Create new user using Sequelize's `create` method
    // Password hashing should be handled by a `beforeCreate` hook in your User model
    const user = await User.create({ email, password });

    // Generate token with the actual user `id`
    const token = generateToken(user); // Pass the user object

    setTokenCookie(res, token);

    // Return user data, using `toJSON()` to respect defaultScope (e.g., exclude password)
    res.status(201).json({
      message: 'User created successfully',
      user: user.toJSON(), // toJSON() is crucial here to get a plain object and apply scopes
      token // Consider if you want to send token in response body AND cookie
    });
  } catch (error) {
    console.error('Signup error:', error);
    // Handle Sequelize unique constraint error specifically if needed
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ error: 'User with this email already exists' });
    }
    res.status(500).json({ error: 'Failed to create user' });
  }
});

// Sign in
router.post('/signin', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').notEmpty().withMessage('Password required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { User } = getModels(req); // Access User model

    const { email, password } = req.body;

    // Find user, explicitly include password using scope to compare
    const user = await User.scope('withPassword').findByEmail(email); // Use the static method

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Check password using the instance method defined on the User model
    const isValidPassword = await user.comparePassword(password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Optional: Check if user is approved
    if (user.status !== 'approved') {
        return res.status(403).json({ error: 'Your account is pending approval.' });
    }

    // Generate token
    const token = generateToken(user); // Pass the user object

    setTokenCookie(res, token);

    res.json({
      message: 'Signed in successfully',
      user: user.toJSON(), // Use toJSON() to apply defaultScope and exclude password
      token
    });
  } catch (error) {
    console.error('Signin error:', error);
    res.status(500).json({ error: 'Failed to sign in' });
  }
});

// Sign out
router.post('/signout', (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
  });
  res.json({ message: 'Signed out successfully' });
});

// Get current user
router.get('/me', authenticateToken, async (req, res) => {
  // `authenticateToken` should attach the user object (or its ID) to `req.user`.
  // If `req.user` contains only the payload from the token (id, email, role, status),
  // you might want to fetch the full user from the DB to ensure fresh data and apply scopes.
  if (!req.user || !req.user.id) { // Check for `id` specifically as it's your PK now
    return res.status(401).json({ error: 'Not authenticated' });
  }

  try {
    const { User } = getModels(req);
    // Fetch user from DB using the ID from the token, applying default scope
    const user = await User.findByPk(req.user.id);

    if (!user) {
      // This case should ideally not happen if the token is valid and user exists
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      user: user.toJSON() // toJSON() will exclude password due to defaultScope
    });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({ error: 'Failed to fetch current user' });
  }
});


// Reset password (placeholder - would need email service)
router.post('/reset-password', [
  body('email').isEmail().normalizeEmail().withMessage('Valid email required')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { User } = getModels(req); // Access User model

    const { email } = req.body;

    // Check if user exists
    const user = await User.findByEmail(email); // Use the static method
    if (!user) {
      // Don't reveal if user exists or not for security reasons
      return res.json({ message: 'If the email exists, a reset link has been sent' });
    }

    // TODO: Implement actual password reset token generation and email sending logic here
    // Example:
    // const resetToken = user.generatePasswordResetToken(); // An instance method on User model
    // await user.save(); // Save the user with the reset token and expiry
    // await sendResetPasswordEmail(user.email, resetToken); // Function to send email

    res.json({ message: 'If the email exists, a reset link has been sent' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: 'Failed to process reset request' });
  }
});

module.exports = router;