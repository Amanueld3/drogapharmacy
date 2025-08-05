const { ProductCategory } = require('../models');

const editCategory = async (req, res) => {
  const { status, custom_name, isTaxable } = req.body;
  const categoryId = req.params.categoryId;

  // Check if categoryId is provided
  if (!categoryId) {
    return res.status(400).json({ message: "Category ID is required" });
  }

  // Ensure at least one field is provided to update
  if (status === undefined && !custom_name && isTaxable === undefined && !req.file) {
    return res.status(400).json({ message: "No valid fields provided to update" });
  }

  // Handle image if uploaded
  let image;
  if (req.file) {
    image = req.file.path; // Multer stores the file path in req.file.path
  }

  // Convert status to Boolean if it's a string
  let statusBoolean = status;
  if (typeof status === 'string') {
    statusBoolean = status.toLowerCase() === 'true'; // Convert 'true'/'false' string to Boolean
  }

  // Convert isTaxable to Boolean if it's a string
  let isTaxableBoolean = isTaxable;
  if (typeof isTaxable === 'string') {
    isTaxableBoolean = isTaxable.toLowerCase() === 'true'; // Convert 'true'/'false' string to Boolean
  }

  // Prepare the update data object
  const updateData = {};

  if (statusBoolean !== undefined) {
    updateData.status = statusBoolean;
  }

  if (custom_name) {
    updateData.custom_name = custom_name;
  }

  if (isTaxableBoolean !== undefined) {
    updateData.isTaxable = isTaxableBoolean;
  }

  if (image) {
    updateData.image = image;
  }

  // Add updatedAt field
  updateData.updatedAt = new Date();

  try {
    const updatedCategory = await ProductCategory.update(updateData, {
      where: { id: categoryId },
      returning: true,  // Sequelize-specific: return the updated row
    });

    if (updatedCategory[0] === 0) {
      return res.status(404).json({ message: 'Category not found' });
    }

    res.json(updatedCategory[1][0]); // The updated record is in the second element of the array
  } catch (error) {
    console.error("Error updating category:", error);
    return res.status(500).json({ message: error.message });
  }
};

const getCategoriesDB = async (req, res) => {
  try {
    const categories = await ProductCategory.findAll({
      where: {
        odooID : null,
        parentId: null
      },
      include: [
        {
          model: ProductCategory,
          as: 'childrens',
          include: [
            {
              model: ProductCategory,
              as: 'childrens',
            },
          ],
        },
      ],
    });

    res.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Error fetching categories', details: error.message });
  }
};

const getCategoryById = async (req, res) => {
  const { categoryId } = req.params;
  try {
    const category = await ProductCategory.findOne({
      where: {
        id: categoryId,
      },
      include: [
        {
          model: ProductCategory,
          as: 'childrens',
          include: [
            {
              model: ProductCategory,
              as: 'childrens',
            },
          ],
        },
      ],
    });

    if (!category) {
      return res.status(404).json({ message: "Category not found" });
    }

    res.json(category);
  } catch (error) {
    console.error("Error fetching category by ID:", error);
    res.status(500).json({ message: "Failed to fetch category" });
  }
};

const getActiveCategories = async (req, res) => {
  try {
    // Get all active categories from the database with their children
    const categories = await ProductCategory.findAll({
      where: {
        status: true,
        odooID : null,
        parentId: null
      },
      include: [
        {
          model: ProductCategory,
          as: 'childrens',
          include: [
            {
              model: ProductCategory,
              as: 'childrens',
            },
          ],
        },
      ],
    });

    res.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Error fetching categories', details: error.message });
  }
};

module.exports = { editCategory, getCategoriesDB, getActiveCategories, getCategoryById };
