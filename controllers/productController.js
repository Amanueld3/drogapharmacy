const { Sequelize, Product, ProductCategory,Location, Category, Warehouse, Review } = require('../models');
const { Op } = require('sequelize');

const getProductFromDB = async (req, res) => {
  try {
    const productId = req.params.productId;

    if (!productId) {
      return res.status(400).json({ message: "Product ID is required" });
    }

    // Find the product by ID and include related models (category, review)
    const product = await Product.findOne({
      where: {
        id: productId, // Using the productId passed as a parameter
      },
      include: [
        {
          model: ProductCategory,
          as: 'category', // Alias if defined in the model association
        },
        // {
        //   model: Review,
        //   as: 'reviews', // Alias if defined in the model association
        // }
      ],
    });

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: error.message });
  }
};

const getProductsFromDB = async (req, res) => {
  let {
    page = 1,
    limit = 10,
    name = '',
    sortBy = 'name',
    sortOrder = 'asc',
    categoryId = '',
    warehouseId = '',
    locationId = '',
  } = req.query;

  page = parseInt(page);
  limit = parseInt(limit);

  if (isNaN(page) || page <= 0) {
    return res.status(400).json({ error: 'Invalid page number. It should be a positive integer.' });
  }

  if (isNaN(limit) || limit <= 0) {
    return res.status(400).json({ error: 'Invalid limit number. It should be a positive integer.' });
  }

  const validSortByFields = ['name', 'price'];
  const validSortOrders = ['asc', 'desc'];

  if (!validSortByFields.includes(sortBy)) {
    return res.status(400).json({ error: 'Invalid sortBy field. It must be "name" or "price".' });
  }

  if (!validSortOrders.includes(sortOrder)) {
    return res.status(400).json({ error: 'Invalid sortOrder. It must be "asc" or "desc".' });
  }

  try {
    const userRole = req.user ? req.user.role : null;

    let filter = {
      name: { [Op.like]: `%${name}%` },
      price: { [Op.notIn]: [0, 1] },
    };


     let categoryIds = [];
// Fetch all descendant category IDs if categoryId is present
if (categoryId) {
    categoryIds = await ProductCategory.getDescendantIdsById(categoryId, true); // include self
}

if (warehouseId) {
    filter.warehouseId = warehouseId;
}

if (locationId) {
    filter['$warehouse.locationId$'] = locationId;
}

// If user is not admin/manager, only show sellable products
if (userRole !== 'ADMIN' && userRole !== 'BRANCH_MANAGER' && userRole !== 'SUPER_ADMIN') {
    filter.isSellable = true;
}

// Only add category filter if we have category IDs to filter by
if (categoryIds.length > 0) {
    filter.categoryId = { [Op.in]: categoryIds };
}

const { count, rows } = await Product.findAndCountAll({
    where: filter,  // Single where clause with all conditions
    include: [
        {
            model: ProductCategory,
            as: 'category',
        },
        {
            model: Warehouse,
            as: 'warehouse',
        },
    ],
    order: [[sortBy, sortOrder]],
    offset: (page - 1) * limit,
    limit: limit,
});

    const pagination = {
      totalCount: count,
      totalPages: Math.ceil(count / limit),
      currentPage: page,
      pageSize: limit,
    };

    return res.status(200).json({
      products: rows,
      pagination,
      message: rows.length === 0 ? 'No products found' : undefined,
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Server error occurred', details: error.message });
  }
};

const getPaginatedProductsByCategoryId = async (categoryId, page = 1, pageSize = 10) => {
  try {
    const skip = (page - 1) * pageSize;

    const products = await Product.findAll({
      where: {
        categoryId: categoryId,
      },
      offset: skip,  // Used to skip the records for pagination
      limit: pageSize,  // Limits the number of records returned
      attributes: ['id', 'name', 'price', 'description', 'images'],  // Selecting specific attributes from the Product table
      include: [
        {
          model: Category,  // Include the associated Category model
          attributes: ['name'],  // Only include the category name to avoid recursion
        },
      ],
    });

    console.log('Fetched products:', products);
    return products;
  } catch (error) {
    console.error('Error fetching paginated products by category ID:', error);
    throw error;
  }
};

// PUT endpoint to update a product
const editProduct = async (req, res) => {
  const productId = req.params.productId;

  // Ensure we destructure the fields correctly
  const { description, isSellable, categoryId } = req.body;

  if (!productId) {
    return res.status(400).json({ message: "Product ID is required" });
  }

  // Handle multiple images if uploaded
  let images = [];
  if (req.files) {
    images = req.files.map(file => file.path); 
  }

  // Ensure that at least one valid field is provided
  if (
    !description &&
    isSellable === undefined &&
    images.length === 0 &&
    categoryId === undefined
  ) {
    return res.status(400).json({ message: "No valid fields provided to update" });
  }

  try {
    // Prepare the update data, handling undefined values
    const updatedData = {
      description: description !== undefined && description !== '' ? description : undefined,
      isSellable: isSellable !== undefined ? isSellable : undefined,
      categoryId: categoryId !== undefined ? categoryId : undefined,
      images: images.length > 0 ? images : undefined,
      updatedAt: new Date(),
    };

    // Clean up the updatedData object to remove undefined fields
    Object.keys(updatedData).forEach(key => updatedData[key] === undefined && delete updatedData[key]);

    // Find the product to update
    const product = await Product.findByPk(productId);

    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Update the product with new data
    await product.update(updatedData);

    //Get all the products matching the updated product name and add the images to those products
    const products = await Product.findAll({
      where: {
        name: product.name,
      },
    });

    // Update all products with the same name
    await Promise.all(products.map(async (relatedProduct) => {
      const updateData = {};
      if (description !== undefined) updateData.description = description;
      if (images.length > 0) updateData.images = images;
      if (isSellable !== undefined) updateData.isSellable = isSellable;
      if (categoryId !== undefined) updateData.categoryId = categoryId;
      await relatedProduct.update(updateData);
    }));

    // Respond with the updated product
    res.json(product);
  } catch (error) {
    console.error("Error updating product:", error);
    return res.status(500).json({ message: error.message });
  }
};

const getProductsByCategoryDB = async (req, res) => {
  const { categoryId } = req.params;  // Extract categoryId from the URL parameter
  let { page = 1, limit = 10, name = '', sortBy = 'createdAt', sortOrder = 'asc' } = req.query;  // Added sortBy and sortOrder for sorting

  // Ensure page and limit are integers
  page = parseInt(page);
  limit = parseInt(limit);

  // Validate page and limit
  if (isNaN(page) || page <= 0) {
    return res.status(400).json({ error: 'Invalid page number. It should be a positive integer.' });
  }

  if (isNaN(limit) || limit <= 0) {
    return res.status(400).json({ error: 'Invalid limit number. It should be a positive integer.' });
  }

  // Validate sortBy and sortOrder
  const validSortByFields = ['name', 'price', 'createdAt', 'updatedAt'];
  const validSortOrders = ['asc', 'desc'];

  if (!validSortByFields.includes(sortBy)) {
    return res.status(400).json({ error: 'Invalid sortBy field. It must be "name", "price", "createdAt", or "updatedAt".' });
  }

  if (!validSortOrders.includes(sortOrder)) {
    return res.status(400).json({ error: 'Invalid sortOrder. It must be "asc" or "desc".' });
  }

  const skip = (page - 1) * limit;
  const take = limit;

  if (!categoryId) {
    return res.status(400).json({ error: 'Category ID is required' });
  }

  try {
    const products = await Product.findAll({
      where: {
        categoryId,
        price: {
          [Op.gt]: 1, // price greater than 1
        },
        name: {
          [Sequelize.Op.like]: `%${name}%`,
        },
      },
      offset: skip,
      limit: take,
      order: [
        [sortBy, sortOrder], // Sorting by dynamic sortBy and sortOrder
        ['price', sortOrder], // Additional sorting by price
      ],
      include: [
        {
          model: Category,
          required: true,
        },
        // {
        //   model: Review,
        //   required: false, // Include reviews if any
        // },
      ],
    });

    const filteredProducts = products.filter(product => product.category !== null);

    const response = filteredProducts.map(product => {
      if (!product.category) {
        console.warn(`Product ${product.id} has no category!`);
        product.category = { id: null, name: 'Uncategorized' };
      }
      return product;
    });

    const totalCount = await Product.count({
      where: {
        categoryId,  // Filter by categoryId
        price: {
          [Op.gt]: 1,  // Only count products with a price greater than 1
        },
        name: {
          [Sequelize.Op.like]: `%${name}%`, // Ensure that count uses the same filter as the products query
        },
      },
    });

    const pagination = {
      totalCount,
      totalPages: Math.ceil(totalCount / take),
      currentPage: page,
      pageSize: take,
    };

    return res.status(200).json({ products: response, pagination });
  } catch (error) {
    console.error('Error fetching products by category ID:', error);
    return res.status(500).json({ error: 'Internal server error', details: error.message });
  }
};

const setTopProducts = async (req, res) => {
  const { topProductIds } = req.body;

  if (!Array.isArray(topProductIds) || topProductIds.length === 0) {
    return res.status(400).json({ 
      message: "Invalid input. An array of product IDs is required." 
    });
  }

  try {
    // Validate products exist and have price > 1
    const products = await Product.findAll({
      where: {
        id: {
          [Sequelize.Op.in]: topProductIds
        }
      }
    });

    // Check if all products exist
    if (products.length !== topProductIds.length) {
      const foundIds = products.map(p => p.id);
      const missingIds = topProductIds.filter(id => !foundIds.includes(id));
      return res.status(400).json({ 
        message: "Some products not found",
        missingIds
      });
    }

    await Product.update(
      { priority: null },
      { where: { price: { [Sequelize.Op.gt]: 1 } } }
    );

    // Set new priorities
    await Product.update(
      { priority: true },
      { where: { id: { [Sequelize.Op.in]: topProductIds } } }
    );

    // Return updated top products
    const updatedTopProducts = await Product.findAll({
      where: { id: { [Sequelize.Op.in]: topProductIds } },
      order: [['price', 'DESC']]
    });

    res.json({
      message: "Top products updated successfully",
      topProducts: updatedTopProducts
    });

  } catch (error) {
    console.error("Error setting top products:", error);
    res.status(500).json({ message: "Failed to set top products", error: error.message });
  }
};


const getTopProducts = async (req, res) => {
  try {
    const topProducts = await Product.findAll({
      where: { priority: true },
      order: [['price', 'DESC']] // Or any other ordering you prefer
    });

    res.json({ topProducts });
  } catch (error) {
    console.error("Error fetching top products:", error);
    res.status(500).json({ error: "Failed to fetch top products" });
  }
};

const removeTopProduct = async (req, res) => {
  const {topProductId} = req.params;

  if (!topProductId) {
    return res.status(400).json({ message: "Top product ID is required" });
  }

  try {
    await Product.update(
      { priority: null },
      { where: { id: topProductId } }
    );
    res.json({ message: "Top product removed successfully" });
  } catch (error) {
    console.error("Error removing top product:", error);
    res.status(500).json({ message: "Failed to remove top product", error: error.message });
  }
};


const getShuffledProductsByCategoryDB = async (req, res) => {
  const { categoryId } = req.params;
  const { page = 1, limit = 10, name = '' } = req.query;

  // Validate page and limit
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const take = parseInt(limit);

  if (!categoryId) {
    return res.status(400).json({ error: 'Category ID is required' });
  }

  try {
    const products = await Product.findAll({
      where: {
        categoryId,
        name: {
          [Sequelize.Op.like]: `%${name}%`,
        },
        price: {
          [Sequelize.Op.gt]: 1,  // Exclude products with a price less than or equal to 1
        },
      },
      offset: skip,
      limit: take,
      include: [
        { model: ProductCategory, as: 'category' }, // Include category details
        // { model: Review, as: 'reviews' }, // Assuming you have a Review model
      ],
    });

    // Filter out products with a null category (if any)
    const filteredProducts = products.filter(product => product.category !== null);

    // Shuffle the products array
    const shuffledProducts = filteredProducts.sort(() => Math.random() - 0.5);

    // Ensure each product has a category
    const response = shuffledProducts.map(product => {
      if (!product.category) {
        console.warn(`Product ${product.id} has no category!`);
        product.category = { id: null, name: 'Uncategorized' }; // Fallback to 'Uncategorized' if no category exists
      }
      return product;
    });

    // Count the total number of products for pagination
    const totalCount = await Product.count({
      where: {
        categoryId,
        name: {
          [Sequelize.Op.like]: `%${name}%`,  // Case-insensitive search for count
        },
        price: {
          [Sequelize.Op.gt]: 1,  // Exclude products with a price of 1 or less
        },
      },
    });

    const pagination = {
      totalCount,
      totalPages: Math.ceil(totalCount / take),
      currentPage: parseInt(page),
      pageSize: take,
    };

    return res.status(200).json({ products: response, pagination });
  } catch (error) {
    console.error('Error fetching shuffled products by category ID:', error);
    return res.status(500).json({ error: 'Internal server error', details: error.message });
  }
};


const getProductsByLocation = async (req, res) => {
  const { locationId } = req.params;  // The locationId from the URL

  try {
    // Step 1: Retrieve the location by ID along with its warehouses and products
    const location = await Location.findOne({
      where: { id: locationId },
      include: {
        model: Warehouse,
        as: 'warehouses',
        include: {
          model: Product,
          as: 'products',  // Include the products related to each warehouse
        }
      }
    });

    if (!location) {
      return res.status(404).json({ message: "Location not found" });
    }

    // Step 2: Extract all products from all warehouses associated with the location
    const products = location.warehouses.reduce((acc, warehouse) => {
      return [...acc, ...warehouse.products];  // Combine products from each warehouse
    }, []);

    // Step 3: Return the products
    res.status(200).json({ products });
  } catch (error) {
    console.error("Error fetching products by location:", error);
    res.status(500).json({ message: "Error fetching products by location" });
  }
};

module.exports = { getProductFromDB, editProduct, getProductsFromDB, getProductsByCategoryDB, getTopProducts, setTopProducts,removeTopProduct, getShuffledProductsByCategoryDB, editProduct,getProductsByLocation };                                                                                 
