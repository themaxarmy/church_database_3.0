// src/config/database.js

import { Sequelize } from 'sequelize';
import User from '../models/User.js'; // Use ES Module import
import FormRecord from '../models/FormRecord.js'; // Use ES Module import

// Create the Sequelize instance
const sequelize = new Sequelize(process.env.DATABASE_URL, {
  dialect: 'postgres',
  logging: process.env.NODE_ENV === 'development' ? console.log : false,
  dialectOptions: {
    ssl: process.env.NODE_ENV === 'production' ? {
      require: true,
      rejectUnauthorized: false
    } : false,
  },
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  },
  define: {
    underscored: true,
  }
});

// Function to initialize all models and set up associations
const initializeModels = (sequelizeInstance) => {
  // Define models by calling their respective functions with the sequelize instance
  const models = {
    User: User(sequelizeInstance),
    FormRecord: FormRecord(sequelizeInstance),
  };

  // Run associations for all models
  Object.values(models)
    .filter(model => typeof model.associate === 'function')
    .forEach(model => model.associate(models));

  return models;
};

// Use ES Module export
export { sequelize, initializeModels };
