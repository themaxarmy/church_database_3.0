// src/models/User.js

import bcrypt from 'bcryptjs';
import { DataTypes } from 'sequelize';
import validator from 'validator';

export default (sequelize) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(255),
      allowNull: false,
      unique: true,
      lowercase: true,
      trim: true,
      validate: {
        isEmail: { msg: 'Please enter a valid email address' },
        notEmpty: { msg: 'Email is required' },
        len: [1, 255],
      }
    },
    password: {
      type: DataTypes.STRING(255),
      allowNull: false,
      validate: {
        notEmpty: { msg: 'Password is required' },
        len: [6, 255],
      }
    },
    status: {
      type: DataTypes.ENUM('pending', 'approved', 'rejected'),
      allowNull: false,
    },
    role: {
      type: DataTypes.ENUM('user', 'admin', 'super_admin'),
      allowNull: false,
    },
    approvedById: {
      type: DataTypes.UUID,
      references: {
        model: 'users',
        key: 'id',
      },
      allowNull: true,
    },
    approvedAt: {
      type: DataTypes.DATE,
      allowNull: true,
    },
  }, {
    sequelize,
    modelName: 'User',
    tableName: 'users',
    timestamps: true,
    underscored: true,
    indexes: [
      { fields: ['email'], unique: true },
      { fields: ['status'] },
      { fields: ['role'] },
      { fields: ['created_at'], order: 'DESC' }
    ],
    defaultScope: {
      attributes: { exclude: ['password'] }
    },
    scopes: {
      withPassword: {
        attributes: { include: ['password'] }
      }
    },
    hooks: {
      // This hook runs before validation, so we can set the default values here.
      beforeValidate: (user, options) => {
        // Set default status and role based on email if they aren't already set
        if (!user.status) {
          user.status = user.email === 'dinkomax@gmail.com' ? 'approved' : 'pending';
        }
        if (!user.role) {
          user.role = user.email === 'dinkomax@gmail.com' ? 'super_admin' : 'user';
        }
        if (!user.approvedAt && user.status === 'approved') {
          user.approvedAt = new Date();
        }
      },
      // This hook runs before the data is saved to the database.
      beforeCreate: async (user, options) => {
        if (user.password) {
          const salt = await bcrypt.genSalt(12);
          user.password = await bcrypt.hash(user.password, salt);
        }
      },
      beforeUpdate: async (user, options) => {
        if (user.changed('password')) {
          const salt = await bcrypt.genSalt(12);
          user.password = await bcrypt.hash(user.password, salt);
        }
      }
    }
  });

  User.prototype.comparePassword = async function(candidatePassword) {
    return bcrypt.compare(candidatePassword, this.getDataValue('password'));
  };

  User.findByEmail = function(email) {
    return this.findOne({ where: { email: email.toLowerCase() } });
  };

  Object.defineProperty(User.prototype, 'isApproved', {
    get() {
      return this.status === 'approved';
    }
  });

  Object.defineProperty(User.prototype, 'isSuperAdmin', {
    get() {
      return this.role === 'super_admin' && this.status === 'approved';
    }
  });

  User.associate = (models) => {
    User.belongsTo(models.User, {
      as: 'approver',
      foreignKey: 'approvedById',
      targetKey: 'id',
      references: {
        model: 'users',
        key: 'id',
      }
    });

    User.hasMany(models.User, {
      as: 'approvedUsers',
      foreignKey: 'approvedById',
      sourceKey: 'id',
    });

    User.hasMany(models.FormRecord, {
        foreignKey: 'submittedById',
        as: 'submittedRecords'
    });
  };

  return User;
};
