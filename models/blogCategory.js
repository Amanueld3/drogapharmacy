module.exports = (sequelize, DataTypes) => {
    const BlogCategory = sequelize.define('BlogCategory', {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      name: DataTypes.STRING,
      createdAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
      updatedAt: {
        type: DataTypes.DATE,
        defaultValue: DataTypes.NOW,
      },
    });
  
    BlogCategory.associate = (models) => {
      BlogCategory.hasMany(models.Blog, { foreignKey: 'blogcategoryId' });
    };
  
    return BlogCategory;
  };
  