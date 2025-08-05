module.exports = (sequelize, DataTypes) => {
  const ProductCategory = sequelize.define('ProductCategory', {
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
      allowNull: false
    },
    isTaxable: {
      type: DataTypes.BOOLEAN,
      defaultValue: false
    },
    status: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    image: DataTypes.STRING,
    custom_name: DataTypes.STRING,
    parentId: { 
      type: DataTypes.UUID,
      references: {
        model: 'ProductCategories',
        key: 'id'
      }
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,
    },
  }, {
    timestamps: true,
    paranoid: true,
    indexes: [
      {
        fields: ['parentId']
      }
    ]
  });

  ProductCategory.associate = (models) => {
    // Products in this category
    ProductCategory.hasMany(models.Product, { 
      foreignKey: 'categoryId',
      as: 'products'
    });
    
    // Child categories
    ProductCategory.hasMany(models.ProductCategory, {
      foreignKey: 'parentId',
      as: 'childrens'
    });
    
    // Parent category
    ProductCategory.belongsTo(models.ProductCategory, {
      foreignKey: 'parentId',
      as: 'parent'
    });
  };
  

  /**
   * Get all descendant categories (children, grandchildren, etc.)
   * @param {boolean} includeSelf - Whether to include the current category in the results
   * @returns {Promise<ProductCategory[]>} Array of descendant categories
   */
  ProductCategory.prototype.getDescendants = async function(includeSelf = false) {
    const descendants = [];
    const queue = [];
    
    if (includeSelf) {
      descendants.push(this);
    }
    
    // Start with immediate children
    const children = await this.getChildrens();
    queue.push(...children);
    
    // Breadth-first traversal
    while (queue.length > 0) {
      const current = queue.shift();
      descendants.push(current);
      
      // Get children of current category
      const currentChildren = await current.getChildrens();
      queue.push(...currentChildren);
    }
    
    return descendants;
  };

  /**
   * Get all descendant category IDs (including self if specified)
   * @param {boolean} includeSelf - Whether to include the current category's ID
   * @returns {Promise<UUID[]>} Array of descendant category IDs
   */
  ProductCategory.prototype.getDescendantIds = async function(includeSelf = false) {
    const descendants = await this.getDescendants(includeSelf);
    return descendants.map(cat => cat.id);
  };

  /**
   * Static method to get descendants by ID
   * @param {UUID} categoryId - The ID of the starting category
   * @param {boolean} includeSelf - Whether to include the starting category
   * @returns {Promise<ProductCategory[]>} Array of descendant categories
   */
  ProductCategory.getDescendantsById = async function(categoryId, includeSelf = false) {
    const category = await ProductCategory.findByPk(categoryId);
    if (!category) return [];
    return category.getDescendants(includeSelf);
  };

  /**
   * Static method to get descendant IDs by ID
   * @param {UUID} categoryId - The ID of the starting category
   * @param {boolean} includeSelf - Whether to include the starting category ID
   * @returns {Promise<UUID[]>} Array of descendant category IDs
   */
  ProductCategory.getDescendantIdsById = async function(categoryId, includeSelf = false) {
    const category = await ProductCategory.findByPk(categoryId);
    if (!category) return [];
    return category.getDescendantIds(includeSelf);
  };

  return ProductCategory;
};