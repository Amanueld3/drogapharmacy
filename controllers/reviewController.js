const { Review, Product, Customer, User } = require('../models');
const { paginate } = require('../helpers/paginate');
const { Sequelize } = require('sequelize');

async function index(req, res) {
  try {
    const reviews = await Review.findAll({
      include: [
        {
          model: Customer,
          as: 'user',
          include: [{
            model: User,
            attributes: ['id', 'fullName', 'email']
          }]
        },
        {
          model: Product,
          as: 'product',
          attributes: ['id', 'name']
        }
      ],
      limit: 10
    });

    // Format the response to flatten the structure
    const formattedReviews = reviews.map(review => {
      const plainReview = review.get({ plain: true });
      return {
        id: plainReview.id,
        rating: plainReview.rating,
        comment: plainReview.comment,
        createdAt: plainReview.createdAt,
        updatedAt: plainReview.updatedAt,
        user: {
          id: plainReview.user.User.id,
          fullName: plainReview.user.User.fullName,
          email: plainReview.user.User.email
        },
        product: plainReview.product
      };
    });

    res.status(200).json(formattedReviews);
  } catch (error) {
    console.error('Error fetching reviews:', error);
    res.status(500).json({ error: 'Error fetching reviews', details: error.message });
  }
}

async function store(req, res) {
  const { productId, rating, comment } = req.body;

  // Input validation
  if (!productId || !rating || !comment) {
    return res.status(400).json({ error: 'All fields (productId, rating, comment) are required' });
  }

  if (rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be between 1 and 5' });
  }

  const customerId = req.userId; // Assuming this comes from authentication middleware

  try {
    // Check if customer exists (with await!)
    const customer = await Customer.findOne({ where: { userId: customerId } });
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' });
    }

    // Check if product exists (recommended additional check)
    const product = await Product.findOne({ where: { id: productId } });
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const newReview = await Review.create({
      customerId: customer.id, // Use the verified customer ID
      productId,
      rating,
      comment,
    });

    return res.status(201).json({
      message: 'Review created successfully',
      review: newReview,
    });

  } catch (error) {
    console.error('Error creating review:', error);
    return res.status(500).json({
      error: 'Error creating review',
      details: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
}

async function store(req, res) {
  const { productId, rating, comment } = req.body;

  // Input validation
  if (!productId || !rating || !comment) {
    return res.status(400).json({ error: 'All fields (productId, rating, comment) are required' });
  }

  if (rating < 1 || rating > 5) {
    return res.status(400).json({ error: 'Rating must be between 1 and 5' });
  }

  try {
    // Get the authenticated user's ID
    const userId = req.userId;
    if (!userId) {
      return res.status(401).json({ error: 'Unauthorized - User not authenticated' });
    }

    // Find the customer associated with this user
    const customer = await Customer.findOne({ 
      where: { userId: userId } 
    });
    
    if (!customer) {
      return res.status(404).json({ error: 'Customer profile not found' });
    }

    // Verify the product exists
    const product = await Product.findOne({ 
      where: { id: productId } 
    });
    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Check for existing review
    const existingReview = await Review.findOne({
      where: {
        customerId: customer.id, // Use the customer.id from the found record
        productId: productId
      }
    });

    if (existingReview) {
      return res.status(409).json({
        error: 'You have already reviewed this product',
        existingReview: {
          id: existingReview.id,
          rating: existingReview.rating,
          comment: existingReview.comment,
          createdAt: existingReview.createdAt
        }
      });
    }

    // Create new review
    const newReview = await Review.create({
      customerId: customer.id,
      productId,
      rating,
      comment
    });

    return res.status(201).json({
      message: 'Review created successfully',
      review: {
        id: newReview.id,
        rating: newReview.rating,
        comment: newReview.comment,
        productId: newReview.productId,
        createdAt: newReview.createdAt
      }
    });

  } catch (error) {
    console.error('Error creating review:', error);
    return res.status(500).json({
      error: 'Error creating review',
      details: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
    });
  }
}

async function update(req, res) {
  const { id } = req.params;
  const { rating, comment } = req.body;
  const customerId = req.userId;
  try {
    const review = await Review.findOne({ where: { id, customerId } });
    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }
    review.rating = rating;
    review.comment = comment;
    await review.save();
    return res.status(200).json({
      message: 'Review updated successfully',
      review,
    });
  } catch (error) {
    console.error('Error updating review:', error);
    return res.status(500).json({ error: 'Error updating review', details: error.message });
  }
}

async function destroy(req, res) {
  const { id } = req.params;
  const customerId = req.userId;
  try {
    const review = await Review.findOne({ where: { id, customerId } });
    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }
    await review.destroy();
    return res.status(200).json({
      message: 'Review deleted successfully',
    });
  } catch (error) {
    console.error('Error deleting review:', error);
    return res.status(500).json({ error: 'Error deleting review', details: error.message });
  }
}

async function getReviewByProductId(req, res) {
  const { productId } = req.params;
  try {
    const reviews = await Review.findAll({
      where: { productId },
      include: [
        {
          model: Customer,
          as: 'user',
          include: [{
            model: User,
            attributes: ['id', 'fullName', 'email']
          }]
        },
        {
          model: Product,
          as: 'product',
          attributes: ['id', 'name']
        }
      ]
    });

    const formattedReviews = reviews.map(review => {
      const plainReview = review.get({ plain: true });
      return {
        id: plainReview.id,
        rating: plainReview.rating,
        comment: plainReview.comment,
        createdAt: plainReview.createdAt,
        updatedAt: plainReview.updatedAt,
        user: {
          id: plainReview.user.User.id,
          fullName: plainReview.user.User.fullName,
          email: plainReview.user.User.email
        },
        product: plainReview.product
      };
    });

    res.status(200).json(formattedReviews);
  } catch (error) {
    console.error('Error fetching review by product ID:', error);
    res.status(500).json({ error: 'Error fetching review', details: error.message });
  }
}

async function show(req, res) {
  const { id } = req.params;
  try {
    const review = await Review.findOne({
      where: { id },
      include: [{ model: Customer, attributes: ['id', 'name', 'email'] }],
    });
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    return res.status(200).json(review);
  } catch (error) {
    console.error('Error fetching review:', error);
    return res.status(500).json({ error: 'Error fetching review', details: error.message });
  }
}

module.exports = { index, store, update, destroy, getReviewByProductId, show };
