const { Sequelize } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
    const Customer = sequelize.define('Customer', {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      phoneNumber: DataTypes.STRING,
      address: DataTypes.STRING,
      loyaltyTierId: DataTypes.INTEGER,
      gender: DataTypes.STRING,
      verified: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
      },
      loyaltyPoints: {
        type: DataTypes.INTEGER,
        defaultValue: 0,
      },
      createdAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updatedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      userId: {
        type: DataTypes.UUID, 
        unique: true,
      },
    });
  
    Customer.associate = (models) => {
      Customer.belongsTo(models.User, { foreignKey: 'userId' });
      Customer.hasMany(models.Order, { foreignKey: 'customerId' });
      Customer.hasMany(models.PaymentDetails, { foreignKey: 'customersId' });
      Customer.hasMany(models.Review, { foreignKey: 'customerId' });
    };
  
    return Customer;
  };
  