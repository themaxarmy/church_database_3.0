const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const cookieParser = require('cookie-parser');
require('dotenv').config();

// NEW: Import Sequelize instance and model initialization function
const { sequelize, initializeModels } = require('./config/database'); // Adjust path if needed

// Import routes
const authRoutes = require('./routes/auth');
const recordRoutes = require('./routes/records'); // Assuming this maps to FormRecord routes
const userRoutes = require('./routes/users');

// Import middleware
const { errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 3001;

// Security middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" }
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use(limiter);

// CORS configuration
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Cookie']
}));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// --- Database Connection, Model Initialization, and Sync ---
// This async function will handle all DB setup
async function startServer() {
  try {
    // Test the database connection
    await sequelize.authenticate();
    console.log('✅ Database connection has been established successfully.');

    // **CRITICAL STEP 1: Initialize your models**
    // This calls the functions in your models folder and populates `sequelize.models`
    initializeModels(sequelize);
    console.log('Sequelize models initialized.');

    // **CRITICAL STEP 2: Synchronize your models with the database**
    // This creates tables, adds columns, etc. based on your model definitions.
    // Use { alter: true } for development to automatically apply changes.
    // For production, use migrations (Sequelize CLI) instead of alter: true.
    await sequelize.sync({ alter: true });
    console.log('All models were synchronized successfully.');

    // **CRITICAL STEP 3: Middleware to attach Sequelize models to the request object**
    // This middleware MUST run BEFORE any routes that depend on `req.db`
    app.use((req, res, next) => {
      req.db = {
        sequelize: sequelize, // The Sequelize instance itself
        User: sequelize.models.User, // The Sequelize User model
        FormRecord: sequelize.models.FormRecord, // The Sequelize FormRecord model
        // Add any other models here if you create them
      };
      next();
    });

    // --- Health check endpoint (now uses Sequelize) ---
    app.get('/health', async (req, res) => {
      let dbStatus = 'disconnected';
      try {
        await sequelize.authenticate(); // Check connection
        dbStatus = 'connected';
      } catch (error) {
        dbStatus = 'error';
        console.error('Health check DB error:', error);
      }

      res.json({
        status: 'OK',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development',
        database: {
          type: 'PostgreSQL (Sequelize)',
          status: dbStatus
        }
      });
    });

    // --- API routes ---
    // These MUST be placed AFTER the `req.db` attachment middleware
    app.use('/api/auth', authRoutes);
    app.use('/api/records', recordRoutes); // Ensure this route is correctly imported and used
    app.use('/api/users', userRoutes);

    // 404 handler (if no route matches)
    app.use('*', (req, res) => {
      res.status(404).json({
        error: 'Route not found',
        path: req.originalUrl,
        method: req.method
      });
    });

    // Global error handler (always last)
    app.use(errorHandler);

    // Start the Express server
    app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📊 Health check: http://localhost:${PORT}/health`);
      console.log(`🌐 API base URL: http://localhost:${PORT}/api`);
    });

  } catch (error) {
    console.error('❌ Unable to connect to the database or sync models:', error);
    process.exit(1); // Exit process if DB connection or sync fails
  }
}

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, shutting down gracefully');
  sequelize.close() // Close Sequelize connection pool
    .then(() => {
      console.log('Sequelize database connection closed');
      process.exit(0);
    })
    .catch(err => {
      console.error('Error closing Sequelize connection:', err);
      process.exit(1);
    });
});

process.on('SIGINT', () => {
  console.log('SIGINT received, shutting down gracefully');
  sequelize.close()
    .then(() => {
      console.log('Sequelize database connection closed');
      process.exit(0);
    })
    .catch(err => {
      console.error('Error closing Sequelize connection:', err);
      process.exit(1);
    });
});

// Call the async function to start the server
startServer();