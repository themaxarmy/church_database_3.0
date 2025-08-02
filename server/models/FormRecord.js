// Remove mongoose import if still present from old code
// import mongoose from 'mongoose'; // NO LONGER NEEDED

import { DataTypes, Op } from 'sequelize'; // Import Op here for searchByName
import validator from 'validator';

// We need to export a function that defines the model
export default (sequelize) => { // Changed to ES module export
  const FormRecord = sequelize.define('FormRecord', {
    // ID (Primary Key) - Matches the UUID type from User model
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
      allowNull: false,
    },
    firstName: {
      type: DataTypes.STRING(100), // STRING(length) for VARCHAR
      allowNull: false,
      // trim: true is not a direct Sequelize option, handle in app logic or setter/getter
      validate: {
        notEmpty: { msg: 'First name is required' },
        len: [1, 100],
      }
    },
    lastName: {
      type: DataTypes.STRING(100),
      allowNull: false,
      // trim: true
      validate: {
        notEmpty: { msg: 'Last name is required' },
        len: [1, 100],
      }
    },
    otherNames: {
      type: DataTypes.STRING(200),
      // trim: true
      defaultValue: null,
      validate: {
        len: [0, 200],
      }
    },
    dateOfBirth: {
      type: DataTypes.DATEONLY, // Use DATEONLY for 'YYYY-MM-DD' without time or timezone
      allowNull: false,
      validate: {
        isDate: true,
        notEmpty: { msg: 'Date of birth is required' },
        isNotInFuture(value) {
          const birthDate = new Date(value);
          const today = new Date();
          if (birthDate > today) {
            throw new Error('Date of birth cannot be in the future');
          }
        }
      }
    },
    picture: {
      type: DataTypes.TEXT, // Store as string (URL or base64)
      defaultValue: null,
      validate: {
        isValidPictureFormat(value) {
          if (value === null) return; // Allow null
          if (!validator.isURL(value) && !value.startsWith('data:image/')) {
            throw new Error('Picture must be a valid URL or base64 image data');
          }
        }
      }
    },
    submittedById: { // Foreign key column, replacing `submittedBy` ObjectId
      type: DataTypes.UUID, // Must match the `id` type of the User model
      allowNull: true,
      references: {
        model: 'users', // The table name (lowercase plural)
        key: 'id',      // The primary key of the referenced model
      }
    },
    // Sequelize automatically adds `created_at` and `updated_at` due to `timestamps: true` and `underscored: true`
  }, {
    // Model options
    sequelize,
    modelName: 'FormRecord',
    tableName: 'form_records', // The actual table name in PostgreSQL (e.g., snake_case plural)
    timestamps: true,
    underscored: true, // IMPORTANT: Ensures `created_at` and `updated_at` are snake_case in DB
    indexes: [
      { fields: ['created_at'], order: 'DESC' }, // Use `created_at` for consistency with `underscored: true`
      { fields: ['first_name', 'last_name'] }, // Use `snake_case` for field names in indexes
      { fields: ['date_of_birth'] },
      { fields: ['submitted_by_id'] } // Index on the foreign key
    ]
  });

  // Mongoose's Virtual for full name
  Object.defineProperty(FormRecord.prototype, 'fullName', {
    get() {
      const names = [this.getDataValue('firstName'), this.getDataValue('otherNames'), this.getDataValue('lastName')]
                    .filter(Boolean);
      return names.join(' ');
    }
  });

  // Mongoose's Static method to search records
  FormRecord.searchByName = function(searchTerm) {
    // Op is now imported at the top, so no need to require here
    return this.findAll({
      where: {
        [Op.or]: [
          { firstName: { [Op.iLike]: `%${searchTerm}%` } },
          { lastName: { [Op.iLike]: `%${searchTerm}%` } },
          { otherNames: { [Op.iLike]: `%${searchTerm}%` } }
        ]
      },
      order: [['created_at', 'DESC']], // Use `created_at` due to `underscored: true`
    });
  };

  // Mongoose's Instance method to get age from date of birth
  FormRecord.prototype.getAge = function() {
    const today = new Date();
    const birthDate = new Date(this.getDataValue('dateOfBirth'));
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();

    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    return age;
  };

  // Define Associations for `FormRecord`
  // This method will be called in your server.js after all models are loaded
  FormRecord.associate = (models) => {
    // A FormRecord belongs to a User (submittedBy)
    FormRecord.belongsTo(models.User, {
      foreignKey: 'submittedById',
      as: 'submittedBy',
      // Explicitly reference the target table's name in lowercase for robustness
      references: {
        model: 'users',
        key: 'id',
      }
    });
  };

  return FormRecord;
};