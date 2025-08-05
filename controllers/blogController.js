const { BlogCategory } = require('../models');

const createBlogCategory = async (req, res) => {
  const { name } = req.body;

  if (!name) {
    return res.status(400).json({ message: 'Name is required to create a blog category' });
  }

  try {
    const blogCategory = await BlogCategory.create({ name });
    return res.status(201).json(blogCategory);
  } catch (error) {
    return res.status(500).json({ message: 'Error creating blog category', error: error.message });
  }
};

const getBlogCategories = async (req, res) => {
  try {
    const blogCategories = await BlogCategory.findAll();
    res.json(blogCategories);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error fetching blog categories' });
  }
};

const getBlogCategoryById = async (req, res) => {
  const { blogcategoryId } = req.params;

  if (!blogcategoryId) {
    return res.status(400).json({ message: 'Blog Category ID is required' });
  }

  try {
    const blogCategory = await BlogCategory.findOne({
      where: { id: blogcategoryId },
      include: { model: Blog }, // Include related blogs
    });

    if (!blogCategory) {
      return res.status(404).json({ message: 'Blog Category not found' });
    }

    res.status(200).json(blogCategory);
  } catch (error) {
    console.error("Error fetching Blog Category:", error);
    res.status(500).json({ message: error.message });
  }
};

const deleteBlogCategory = async (req, res) => {
  const { blogcategoryId } = req.params;

  try {
    // Delete blogs with the given category ID
    await Blog.destroy({ where: { blogcategoryId } });

    // Then delete the category itself
    const deletedBlogCategory = await BlogCategory.destroy({
      where: { id: blogcategoryId },
    });

    if (deletedBlogCategory) {
      res.status(200).json({ message: "Blog Category and related Blogs deleted successfully" });
    } else {
      res.status(404).json({ message: "Blog Category not found" });
    }
  } catch (error) {
    console.error("Error deleting Blog Category:", error);
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createBlogCategory,
  getBlogCategories,
  getBlogCategoryById,
  deleteBlogCategory,
};
