const express = require('express');
const { body, validationResult } = require('express-validator');
// REMOVE THIS: const User = require('../models/User'); // We no longer import the model directly here

const { authenticateToken, requireSuperAdmin } = require('../middleware/auth');
const { Op, fn, col, literal } = require('sequelize'); // Import Sequelize operators and functions

const router = express.Router();

// Helper to get models from req.db (same as in auth.js and records.js)
const getModels = (req) => {
  if (!req.db || !req.db.User) {
    throw new Error('Database models not available on request object. Ensure Sequelize is properly initialized and attached to req.db.');
  }
  return { User: req.db.User };
};

// Get all users (super admin only)
router.get('/', authenticateToken, requireSuperAdmin, async (req, res) => {
  try {
    const { User } = getModels(req);

    // Sequelize equivalent of .find({}) .select('-password') .sort({ createdAt: -1 }) .populate('approvedBy', 'email');
    const users = await User.findAll({
      // defaultScope in your User model should handle `-password` (excluding it)
      attributes: {
        exclude: ['password'] // Explicitly exclude if defaultScope is not desired or for clarity
      },
      order: [['createdAt', 'DESC']], // Sort by createdAt descending
      include: [{ // Populate 'approvedBy' (self-referencing association as 'approver')
        model: User, // It's a User model referencing itself
        as: 'approver', // The alias used in the association (from User.associate)
        attributes: ['id', 'email'] // Select only id and email for the approver
      }]
    });

    res.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Get single user
router.get('/:id', authenticateToken, requireSuperAdmin, async (req, res) => {
  try {
    const { User } = getModels(req);

    // Sequelize equivalent of User.findById(req.params.id) .select('-password') .populate('approvedBy', 'email');
    const user = await User.findByPk(req.params.id, { // Use findByPk for primary key lookup
      attributes: {
        exclude: ['password'] // Explicitly exclude if defaultScope is not desired or for clarity
      },
      include: [{
        model: User,
        as: 'approver', // Alias for self-referencing association
        attributes: ['id', 'email']
      }]
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user); // user.toJSON() is implicitly called for responses, but can be explicit for clarity
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

// Approve user
router.patch('/:id/approve', authenticateToken, requireSuperAdmin, async (req, res) => {
  try {
    const { User } = getModels(req);

    // Find the user to approve
    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.status === 'approved') {
      return res.status(400).json({ error: 'User is already approved' });
    }

    // Update user properties using Sequelize's `update` method or direct assignment + save
    await user.update({
      status: 'approved',
      approvedById: req.user.id, // Use req.user.id (Sequelize PK)
      approvedAt: new Date()
    });

    // To get the updated user with 'approver' populated in the response,
    // you might need to fetch it again or use `reload`.
    const updatedUser = await User.findByPk(user.id, {
      attributes: { exclude: ['password'] },
      include: [{
        model: User,
        as: 'approver',
        attributes: ['id', 'email']
      }]
    });

    res.json({
      message: 'User approved successfully',
      user: updatedUser.toJSON() // Use toJSON()
    });
  } catch (error) {
    console.error('Approve user error:', error);
    res.status(500).json({ error: 'Failed to approve user' });
  }
});

// Reject user
router.patch('/:id/reject', authenticateToken, requireSuperAdmin, async (req, res) => {
  try {
    const { User } = getModels(req);

    const user = await User.findByPk(req.params.id);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.status === 'rejected') {
      return res.status(400).json({ error: 'User is already rejected' });
    }

    // Set approvedBy and approvedAt to null for rejection
    await user.update({
      status: 'rejected',
      approvedById: null, // Set foreign key to null
      approvedAt: null
    });

    res.json({
      message: 'User rejected successfully',
      user: user.toJSON() // user is already updated in memory, and toJSON will apply scopes
    });
  } catch (error) {
    console.error('Reject user error:', error);
    res.status(500).json({ error: 'Failed to reject user' });
  }
});

// Update user role
router.patch('/:id/role', authenticateToken, requireSuperAdmin, [
  body('role').isIn(['user', 'admin', 'super_admin']).withMessage('Invalid role')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { User } = getModels(req);

    const { role } = req.body;
    const userId = req.params.id; // This is the ID of the user being modified

    // Prevent changing own role
    // req.user.id holds the ID of the authenticated user
    if (userId === req.user.id) { // Compare Sequelize IDs (UUIDs as strings)
      return res.status(400).json({ error: 'Cannot change your own role' });
    }

    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    await user.update({ role: role });

    res.json({
      message: 'User role updated successfully',
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Update user role error:', error);
    res.status(500).json({ error: 'Failed to update user role' });
  }
});

// Delete user (super admin only, with restrictions)
router.delete('/:id', authenticateToken, requireSuperAdmin, async (req, res) => {
  try {
    const { User } = getModels(req);

    const userId = req.params.id;

    // Prevent deleting own account
    if (userId === req.user.id) {
      return res.status(400).json({ error: 'Cannot delete your own account' });
    }

    const user = await User.findByPk(userId);

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Prevent deleting other super admins
    if (user.role === 'super_admin') {
      return res.status(400).json({ error: 'Cannot delete other super admin accounts' });
    }

    // Sequelize equivalent of User.findByIdAndDelete(userId)
    await User.destroy({
      where: { id: userId }
    });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({ error: 'Failed to delete user' });
  }
});

// Get user statistics
router.get('/stats/overview', authenticateToken, requireSuperAdmin, async (req, res) => {
  try {
    const { User } = getModels(req);

    // Sequelize equivalent of aggregation pipeline
    const stats = await User.findAll({
      attributes: [
        [fn('COUNT', col('id')), 'total'],
        [fn('COUNT', literal("CASE WHEN status = 'pending' THEN 1 END")), 'pending'],
        [fn('COUNT', literal("CASE WHEN status = 'approved' THEN 1 END")), 'approved'],
        [fn('COUNT', literal("CASE WHEN status = 'rejected' THEN 1 END")), 'rejected'],
        [fn('COUNT', literal("CASE WHEN role = 'user' THEN 1 END")), 'users'],
        [fn('COUNT', literal("CASE WHEN role = 'admin' THEN 1 END")), 'admins'],
        [fn('COUNT', literal("CASE WHEN role = 'super_admin' THEN 1 END")), 'superAdmins']
      ],
      group: [], // An empty group means aggregate over the entire table
      raw: true // Get plain data, not Sequelize instances
    });

    // The result from findAll with group: [] is an array with one object.
    // Ensure to handle the case where no users exist.
    const result = stats[0] || {
      total: 0,
      pending: 0,
      approved: 0,
      rejected: 0,
      users: 0,
      admins: 0,
      superAdmins: 0
    };

    res.json(result);
  } catch (error) {
    console.error('Get user stats error:', error);
    res.status(500).json({ error: 'Failed to fetch user statistics' });
  }
});

module.exports = router;