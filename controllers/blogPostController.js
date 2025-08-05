const { Blog, BlogCategory } = require('../models');

/**
 * Create a new blog
 */
const path = require('path');

// Allowed image extensions
const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp'];

const createBlog = async (req, res) => {
  const { description, link, blogcategoryId } = req.body;

  // Validate required fields
  if (!description || !link || !blogcategoryId) {
    return res.status(400).json({ message: 'Missing required fields' });
  }

  // Validate uploaded files
  if (!req.files || req.files.length === 0) {
    return res.status(400).json({ message: 'At least one image is required' });
  }

  const invalidFiles = req.files.filter(
    (file) => !allowedExtensions.includes(path.extname(file.originalname).toLowerCase())
  );

  if (invalidFiles.length > 0) {
    return res.status(400).json({ message: 'Invalid image file type(s) uploaded' });
  }

  try {
    // Check if blog category exists
    const blogCategory = await BlogCategory.findByPk(blogcategoryId);
    if (!blogCategory) {
      return res.status(404).json({ message: 'Blog Category not found' });
    }

    // Map image paths
    const images = req.files.map((file) => file.path);

    // Create blog
    const blog = await Blog.create({
      description,
      link,
      blogcategoryId,
      images,
    });

    res.status(201).json({
      message: 'Blog created successfully',
      blog,
    });
  } catch (error) {
    console.error('Error creating blog:', error);
    res.status(500).json({ message: 'Error creating blog', error: error.message });
  }
};


/**
 * Get all blogs with pagination
 */
const getBlogs = async (req, res) => {
  let { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'DESC' } = req.query;

  page = parseInt(page);
  limit = parseInt(limit);

  if (isNaN(page) || page <= 0 || isNaN(limit) || limit <= 0) {
    return res.status(400).json({ message: 'Invalid page or limit' });
  }

  try {
    const totalCount = await Blog.count();

    const blogs = await Blog.findAll({
      offset: (page - 1) * limit,
      limit,
      order: [[sortBy, sortOrder]],
      include: [{ model: BlogCategory }],
    });

    res.status(200).json({
      blogs,
      pagination: {
        totalCount,
        totalPages: Math.ceil(totalCount / limit),
        currentPage: page,
        pageSize: limit,
      },
    });
  } catch (error) {
    console.error('Error fetching blogs:', error);
    res.status(500).json({ message: 'Error fetching blogs', error: error.message });
  }
};

/**
 * Get blog by ID
 */
const getBlogById = async (req, res) => {
  const { blogId } = req.params;

  try {
    const blog = await Blog.findOne({
      where: { id: blogId },
      include: [{ model: BlogCategory }],
    });

    if (!blog) {
      return res.status(404).json({ message: 'Blog not found' });
    }

    res.status(200).json({ blog });
  } catch (error) {
    console.error('Error fetching blog:', error);
    res.status(500).json({ message: 'Error fetching blog', error: error.message });
  }
};

const editBlog = async (req, res) => {
 const {blogId} = req.params;
 try {
  const blog = await Blog.findByPk(blogId);
  if (!blog) {
    return res.status(404).json({ message: 'Blog not found' });
  }
  blog.description = req.body.description;
  blog.link = req.body.link;
  blog.blogcategoryId = req.body.blogcategoryId;
  if(req.files){
      const images = req.files.map(file => file.path);
      blog.images = images;
  }
  await blog.save();
  res.status(200).json({ blog });
 } catch (error) {
  console.error('Error editing blog:', error);
  res.status(500).json({ message: 'Error editing blog', error: error.message });
 }
};

const deleteBlog = async (req, res) => {
 const {blogId} = req.params;
 try {
  const blog = await Blog.findByPk(blogId);
  if (!blog) {
    return res.status(404).json({ message: 'Blog not found' });
  }
  await blog.destroy();
  res.status(200).json({ message: 'Blog deleted successfully' });
 } catch (error) {
  console.error('Error deleting blog:', error);
  res.status(500).json({ message: 'Error deleting blog', error: error.message });
 }
};

module.exports = {
  createBlog,
  getBlogs,
  getBlogById,
  editBlog,
  deleteBlog
};