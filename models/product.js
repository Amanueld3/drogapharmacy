module.exports = (sequelize, DataTypes) => {
    const Product = sequelize.define('Product', {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      odooId: {
        type: DataTypes.INTEGER,
        unique: true,
      },
      name: {
        type: DataTypes.STRING,
        allowNull: false,
      },      
      quantity: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },      
      description: DataTypes.TEXT,
      price: DataTypes.FLOAT,
      categoryId: DataTypes.STRING,
      warehouseId: DataTypes.STRING,
      images: {
        type: DataTypes.JSONB, // Store an array of image URLs
        defaultValue: [],
      },
      priority: DataTypes.BOOLEAN,
      isSellable: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
      },
      expirationDate: { 
        type: DataTypes.DATE, 
        allowNull: true,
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
  
    Product.associate = (models) => {
      Product.belongsTo(models.Warehouse, { foreignKey: 'warehouseId', as: 'warehouse'  });
      Product.belongsTo(models.ProductCategory, { foreignKey: 'categoryId',as: 'category' });
      Product.hasMany(models.OrderItem, { foreignKey: 'product_id',as: 'orderItems' });
      Product.hasMany(models.Review, { foreignKey: 'productId' });
      Product.hasMany(models.Section, { foreignKey: 'productId', as: 'sections' });
    };
  
    return Product;
  };
  