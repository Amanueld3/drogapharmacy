const { Sequelize, DataTypes } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  const User = sequelize.define('User', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    fullName: DataTypes.STRING,
    email: {
      type: DataTypes.STRING,
      unique: true,
    },
    password: DataTypes.STRING,
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    role: {
      type: DataTypes.ENUM,
      values: ['CUSTOMER', 'ADMIN', 'BRANCH_MANAGER', 'SUPER_ADMIN'],
      defaultValue: 'CUSTOMER',
    },
    locationId: {
      type: Sequelize.UUID, // Make sure it's UUID to match the Locations table
      allowNull: true,
      references: {
        model: 'Locations', // Reference to Locations table
        key: 'id', // This should match the type and name of the id column in Locations
      },
      onDelete: 'SET NULL',
    },    
    image: DataTypes.STRING,
    verificationToken: DataTypes.STRING,
    tokenExpiry: DataTypes.DATE,
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  });

  // Associations
  User.associate = (models) => {
    // A User can have one Customer
    User.hasOne(models.Customer, { foreignKey: 'userId', as: 'customer' });
    // A User belongs to a Location
    User.belongsTo(models.Location, { foreignKey: 'locationId', as: 'location' });
  };

  return User;
};
