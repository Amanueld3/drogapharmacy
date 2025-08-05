module.exports = (sequelize, DataTypes) => {
    const PaymentDetails = sequelize.define('PaymentDetails', {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      orderId: DataTypes.STRING,
      customersId: DataTypes.STRING,
      paymentMethodId: DataTypes.STRING,
      paymentStatus: {
        type: DataTypes.ENUM,
        values: ['pending', 'failed', 'done'],
      },
      createdAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updatedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
    });
  
    PaymentDetails.associate = (models) => {
      PaymentDetails.belongsTo(models.Order, { foreignKey: 'orderId' });
      PaymentDetails.belongsTo(models.Customer, { foreignKey: 'customersId' });
      PaymentDetails.belongsTo(models.PaymentMethod, { foreignKey: 'paymentMethodId' });
    };
  
    return PaymentDetails;
  };
  