// models/Review.js
module.exports = (sequelize, DataTypes) => {
  const Review = sequelize.define('Review', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    rating: {
      type: DataTypes.INTEGER,
      allowNull: false,
      validate: {
        min: 1,
        max: 5
      }
    },
    comment: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    customerId: {
      type: DataTypes.UUID,
      allowNull: false
    },
    productId: {
      type: DataTypes.UUID,
      allowNull: false
    }
  }, {
    timestamps: true,
  });

  Review.associate = (models) => {
    Review.belongsTo(models.Customer, {
      foreignKey: 'customerId',
      as: 'user'
    });
    Review.belongsTo(models.Product, {
      foreignKey: 'productId',
      as: 'product'
    });
  };

  return Review;
};
