module.exports = (sequelize, DataTypes) => {
    const Order = sequelize.define('Order', {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      customerId: DataTypes.STRING,
      total_amount: {
        type: DataTypes.FLOAT,
        allowNull: false,  // This ensures a value must be provided
      },
      status: DataTypes.STRING,
      createdAt: {
        type: DataTypes.DATE,
        field: 'created_at',
        defaultValue: DataTypes.NOW,
      },
      updatedAt: {
        type: DataTypes.DATE,
        field: 'updated_at',
        defaultValue: DataTypes.NOW,
      },
    });
  
    Order.associate = (models) => {
      Order.belongsTo(models.Customer, { foreignKey: 'customerId' });
      Order.hasMany(models.OrderItem, { foreignKey: 'order_id' });
      Order.hasMany(models.PaymentDetails, { foreignKey: 'orderId' });
    };
  
    return Order;
  };
  