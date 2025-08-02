const errorHandler = (err, req, res, next) => {
  // Log the error for debugging purposes (always a good idea)
  console.error('Error in error handler:', err);
  // console.error('Error Stack:', err.stack); // Uncomment for more detailed stack in dev if needed

  // --- Sequelize Error Handling ---

  // Sequelize Validation Error (e.g., `allowNull: false` violations, custom validators failing)
  if (err.name === 'SequelizeValidationError') {
    const errors = err.errors.map(e => ({
      message: e.message,
      path: e.path,    // The field that caused the error
      value: e.value   // The invalid value
    }));
    return res.status(400).json({
      error: 'Validation failed',
      details: errors
    });
  }

  // Sequelize Unique Constraint Error (e.g., duplicate email)
  if (err.name === 'SequelizeUniqueConstraintError') {
    const errors = err.errors.map(e => ({
      message: e.message,
      path: e.path, // The field that caused the unique constraint violation
      value: e.value
    }));
    return res.status(409).json({ // 409 Conflict is often more appropriate for duplicate resources
      error: 'Duplicate entry',
      details: errors,
      // You might want to return a more generic message for production:
      // error: `${errors[0]?.path || 'Resource'} already exists`
    });
  }

  // Sequelize Database Error (generic SQL errors, e.g., invalid UUID format (PostgreSQL code 22P02))
  if (err.name === 'SequelizeDatabaseError') {
    // Check for specific PostgreSQL codes if you want to handle them differently
    // For example, 22P02 is "invalid text representation" often for invalid UUIDs
    if (err.parent && err.parent.code === '22P02') {
      return res.status(400).json({
        error: 'Invalid ID format or data type mismatch',
        details: err.parent.detail || err.parent.message // PostgreSQL specific detail
      });
    }
    // Fallback for other generic database errors
    return res.status(500).json({
      error: 'Database error',
      details: err.message // Sequelize's error message
      // ...(process.env.NODE_ENV === 'development' && { originalError: err.parent }) // Include original DB error in dev
    });
  }

  // --- JWT Errors (remain unchanged) ---
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({
      error: 'Invalid token'
    });
  }

  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({
      error: 'Token expired'
    });
  }

  // --- Other Application-Specific Errors / Generic Fallback ---

  // Custom HTTP errors (if you define custom error classes with a 'status' property)
  if (err.status) {
    return res.status(err.status).json({
      error: err.message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    });
  }

  // Default error (catch-all for unhandled errors)
  res.status(500).json({
    error: 'Internal server error',
    message: err.message || 'An unexpected error occurred.', // Use err.message if available
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack }) // Include stack in development
  });
};

module.exports = { errorHandler };