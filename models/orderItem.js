module.exports = (sequelize, DataTypes) => {
    const OrderItem = sequelize.define('OrderItem', {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      orderId: {  // Make sure this matches the field in the database
        type: DataTypes.UUID,
        field: 'order_id',  // Maps to the `order_id` column in the database
        allowNull: false,  // Ensure it's not nullable
      },
      product_id: DataTypes.UUID,
      quantity: DataTypes.INTEGER,
      total: DataTypes.FLOAT,
      vat: DataTypes.FLOAT,
      subtotal: DataTypes.FLOAT,
      warehouse_id: DataTypes.UUID,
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
  
    OrderItem.associate = (models) => {
      OrderItem.belongsTo(models.Order, { foreignKey: 'order_id' });
      OrderItem.belongsTo(models.Product, { foreignKey: 'product_id' });
      OrderItem.belongsTo(models.Warehouse, { foreignKey: 'warehouse_id' });
    };
  
    return OrderItem;
  };
  