module.exports = (sequelize, DataTypes) => {
    const Warehouse = sequelize.define('Warehouse', {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      odooId: {
        type: DataTypes.INTEGER,
        unique: true,
      },
      status: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      name: DataTypes.STRING,
      custom_name: DataTypes.STRING,
      locationId: DataTypes.STRING,
      updatedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
    });
  
    Warehouse.associate = (models) => {
      Warehouse.hasMany(models.Product, { foreignKey: 'warehouseId' });
      Warehouse.hasMany(models.OrderItem, { foreignKey: 'warehouse_id' });
      Warehouse.belongsTo(models.Location, { foreignKey: 'locationId' });
    };
  
    return Warehouse;
  };
  