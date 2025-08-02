const express = require('express');
const { body, validationResult, query } = require('express-validator');
const { authenticateToken, requireApproved, optionalAuth } = require('../middleware/auth');
const { Op } = require('sequelize'); // Import Sequelize operators

const router = express.Router();

// Helper to get models from req.db
const getModels = (req) => {
  if (!req.db || !req.db.FormRecord || !req.db.User) {
    throw new Error('Database models not available on request object. Ensure Sequelize is properly initialized and attached to req.db.');
  }
  return { FormRecord: req.db.FormRecord, User: req.db.User };
};


// Get all records (authenticated users only)
router.get('/', authenticateToken, requireApproved, [
  query('search').optional().isString().trim(),
  query('limit').optional().isInt({ min: 1, max: 100 }).toInt(), // .toInt() helps with type
  query('page').optional().isInt({ min: 1 }).toInt() // .toInt() helps with type
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { FormRecord, User } = getModels(req);

    const { search, limit = 50, page = 1 } = req.query;
    const offset = (page - 1) * limit; // Sequelize uses offset instead of skip

    let whereClause = {}; // Sequelize uses `where` for queries

    // Add search functionality
    if (search) {
      // Use Op.iLike for case-insensitive partial match in PostgreSQL
      whereClause = {
        [Op.or]: [
          { firstName: { [Op.iLike]: `%${search}%` } },
          { lastName: { [Op.iLike]: `%${search}%` } },
          { otherNames: { [Op.iLike]: `%${search}%` } }
        ]
      };
    }

    // Get records with pagination
    const { count, rows: records } = await FormRecord.findAndCountAll({
      where: whereClause,
      order: [['createdAt', 'DESC']], // Sort by createdAt descending
      limit: limit,
      offset: offset,
      include: [ // Mongoose's `populate` is Sequelize's `include`
        {
          model: User, // The associated model
          as: 'submittedBy', // The alias defined in your association
          attributes: ['id', 'email'] // Fields to select from the User model
        }
      ]
    });

    res.json({
      records,
      pagination: {
        page: page,
        limit: limit,
        total: count, // `count` from findAndCountAll
        pages: Math.ceil(count / limit)
      }
    });
  } catch (error) {
    console.error('Get records error:', error);
    res.status(500).json({ error: 'Failed to fetch records' });
  }
});

// Get single record
router.get('/:id', authenticateToken, requireApproved, async (req, res) => {
  try {
    const { FormRecord, User } = getModels(req);

    const record = await FormRecord.findByPk(req.params.id, { // Sequelize's findByPk for primary key lookup
      include: [
        {
          model: User,
          as: 'submittedBy',
          attributes: ['id', 'email']
        }
      ]
    });

    if (!record) {
      return res.status(404).json({ error: 'Record not found' });
    }

    res.json(record);
  } catch (error) {
    console.error('Get record error:', error);
    res.status(500).json({ error: 'Failed to fetch record' });
  }
});

// Create new record (public endpoint for form submissions)
router.post('/', optionalAuth, [
  body('firstName').trim().isLength({ min: 1, max: 100 }).withMessage('First name is required (max 100 chars)'),
  body('lastName').trim().isLength({ min: 1, max: 100 }).withMessage('Last name is required (max 100 chars)'),
  body('otherNames').optional().trim().isLength({ max: 200 }).withMessage('Other names max 200 chars'),
  body('dateOfBirth').isISO8601().withMessage('Valid date of birth required'),
  body('picture').optional().isString().withMessage('Picture must be a string')
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { FormRecord, User } = getModels(req); // Need User for `include` later

    const { firstName, lastName, otherNames, dateOfBirth, picture } = req.body;

    // Validate date is not in future
    const birthDate = new Date(dateOfBirth);
    const today = new Date();
    if (birthDate > today) {
      return res.status(400).json({ error: 'Date of birth cannot be in the future' });
    }

    // Create record data
    const recordData = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      otherNames: otherNames ? otherNames.trim() : null, // Store as null if empty string/undefined
      dateOfBirth,
      picture: picture || null
    };

    // Add submittedById if user is authenticated (using req.user.id for PostgreSQL UUID/PK)
    if (req.user && req.user.id) {
      recordData.submittedById = req.user.id; // Assuming req.user is a Sequelize instance with an 'id' property
    }

    // Create record using Sequelize's create method
    // Sequelize's `create` method returns the created instance
    const record = await FormRecord.create(recordData);

    // If you need the `submittedBy` user populated immediately for the response:
    // Fetch the record again with the association or use a specific find call.
    const createdRecordWithUser = await FormRecord.findByPk(record.id, {
      include: [
        {
          model: User,
          as: 'submittedBy',
          attributes: ['id', 'email']
        }
      ]
    });

    res.status(201).json({
      message: 'Record created successfully',
      record: createdRecordWithUser // Return the record with populated user
    });
  } catch (error) {
    console.error('Create record error:', error);
    res.status(500).json({ error: 'Failed to create record' });
  }
});

// Update record
router.put('/:id', authenticateToken, requireApproved, [
  body('firstName').optional().trim().isLength({ min: 1, max: 100 }),
  body('lastName').optional().trim().isLength({ min: 1, max: 100 }),
  body('otherNames').optional().trim().isLength({ max: 200 }),
  body('dateOfBirth').optional().isISO8601(),
  body('picture').optional().isString()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors.array()
      });
    }

    const { FormRecord, User } = getModels(req);

    const { firstName, lastName, otherNames, dateOfBirth, picture } = req.body;

    // Validate date if provided
    if (dateOfBirth) {
      const birthDate = new Date(dateOfBirth);
      const today = new Date();
      if (birthDate > today) {
        return res.status(400).json({ error: 'Date of birth cannot be in the future' });
      }
    }

    // Build update object
    const updateData = {};
    if (firstName !== undefined) updateData.firstName = firstName.trim();
    if (lastName !== undefined) updateData.lastName = lastName.trim();
    if (otherNames !== undefined) updateData.otherNames = otherNames.trim(); // or `null` if empty string is not desired
    if (dateOfBirth !== undefined) updateData.dateOfBirth = dateOfBirth;
    if (picture !== undefined) updateData.picture = picture;

    // Find the record first, then update it. This allows for validation and hooks.
    const record = await FormRecord.findByPk(req.params.id);

    if (!record) {
      return res.status(404).json({ error: 'Record not found' });
    }

    await record.update(updateData); // Update the found instance

    // Re-fetch with population (include) for the response
    const updatedRecordWithUser = await FormRecord.findByPk(record.id, {
      include: [
        {
          model: User,
          as: 'submittedBy',
          attributes: ['id', 'email']
        }
      ]
    });

    res.json({
      message: 'Record updated successfully',
      record: updatedRecordWithUser
    });
  } catch (error) {
    console.error('Update record error:', error);
    res.status(500).json({ error: 'Failed to update record' });
  }
});

// Delete record
router.delete('/:id', authenticateToken, requireApproved, async (req, res) => {
  try {
    const { FormRecord } = getModels(req);

    // Use destroy method for deletion
    const deletedCount = await FormRecord.destroy({
      where: { id: req.params.id }
    });

    if (deletedCount === 0) { // If no record was deleted
      return res.status(404).json({ error: 'Record not found' });
    }

    res.json({ message: 'Record deleted successfully' });
  } catch (error) {
    console.error('Delete record error:', error);
    res.status(500).json({ error: 'Failed to delete record' });
  }
});

// Search records (Refactored to use the main GET / route's search capabilities)
// If you specifically need a dedicated search endpoint for `/search/:term`
// and want a custom method like `searchByName` on your Sequelize model:
router.get('/search/:term', authenticateToken, requireApproved, async (req, res) => {
  try {
    const { FormRecord, User } = getModels(req);
    const { term } = req.params;

    // Assuming you've defined FormRecord.searchByName as a static method
    // on your Sequelize model (similar to how you had it in Mongoose).
    // If not, you'd replicate the Op.or query directly here.
    const records = await FormRecord.findAll({
      where: {
        [Op.or]: [
          { firstName: { [Op.iLike]: `%${term}%` } },
          { lastName: { [Op.iLike]: `%${term}%` } },
          { otherNames: { [Op.iLike]: `%${term}%` } }
        ]
      },
      limit: 20,
      include: [
        {
          model: User,
          as: 'submittedBy',
          attributes: ['id', 'email']
        }
      ]
    });

    res.json(records);
  } catch (error) {
    console.error('Search records error:', error);
    res.status(500).json({ error: 'Failed to search records' });
  }
});

module.exports = router;