module.exports = (sequelize, DataTypes) => {
  const Blog = sequelize.define('Blog', {
    id: {
      type: DataTypes.UUID,
      primaryKey: true,
      defaultValue: DataTypes.UUIDV4,
    },
    description: DataTypes.STRING,
    link: DataTypes.STRING,
    blogcategoryId: {
      type: DataTypes.UUID,
      references: {
        model: 'BlogCategory',
        key: 'id',
      },
    },
    images: {
      type: DataTypes.JSONB, // Store an array of image URLs
      defaultValue: [], // Default is an empty array if no images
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

  Blog.associate = (models) => {
    Blog.belongsTo(models.BlogCategory, { foreignKey: 'blogcategoryId' });
  };

  return Blog;
};

