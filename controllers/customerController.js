const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { Order, User, Customer } = require('../models');
const { sendVerificationEmail } = require('../helpers/mailers');
const crypto = require('crypto');
const { customerSchema } = require('../helpers/validator');
const { Op, Sequelize } = require('sequelize');

// Register Customer
const register = async (req, res) => {
  const { error } = customerSchema.validate(req.body, { abortEarly: false });

  if (error) {
    const errorMessages = error.details.map(detail => detail.message);
    return res.status(400).json({ message: 'Validation failed', errors: errorMessages });
  }

  const { email, password, role, phoneNumber, fullName, address, gender, loyaltyTierId } = req.body;

  try {
    // Default the role to 'CUSTOMER' if not provided
    const userRole = role || 'CUSTOMER';  // Use 'CUSTOMER' as the default role if not provided

    if (!email || !password || !phoneNumber || !fullName) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    // Check if user already exists by email or phone number
    const userExists = await User.findOne({
      where: { 
        [Sequelize.Op.or]: [
          { email },
          { '$customer.phoneNumber$': phoneNumber }, // Checking with the associated Customer model
        ],
      },
      include: [{ model: Customer, as: 'customer' }],
    });

    if (userExists) {
      return res.status(400).json({ message: 'User already exists' });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Generate a verification token for customers
    const verificationToken = crypto.randomBytes(20).toString('hex');
    const tokenExpiry = new Date();
    tokenExpiry.setHours(tokenExpiry.getHours() + 24);  // Token expires in 24 hours

    // Create user and associated customer record
    const user = await User.create({
      email,
      fullName,
      password: hashedPassword,
      isActive: true,
      role: userRole,
      verificationToken,
      tokenExpiry,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    // Now create the associated customer record
    const customer = await Customer.create({
      phoneNumber,
      address,
      gender,
      loyaltyTierId,
      verified: true,  // Initially set to false for new customers
      userId: user.id, // Associate customer with the user by userId
    });

    // Generate JWT Token for registration
    const payload = {
      userId: user.id,
      email: user.email,
      role: user.role,
    };

    const jwtToken = jwt.sign(payload, process.env.JWT_REGISTRATION_SECRET, { expiresIn: '1h' });

    // Send verification email for customers
    // if (userRole === 'CUSTOMER') {
    //   await sendVerificationEmail(email, verificationToken, user.fullName);
    // }

    // Exclude sensitive fields from the response
    const { password: _, verificationToken: __, tokenExpiry: ___, ...userData } = user.toJSON(); // Exclude sensitive fields
    return res.status(201).json({
      message: 'User created successfully',
      user: { ...userData, customer: customer.toJSON() }, // Include the customer data as well
      token: jwtToken, // Send the JWT registration token
    });

  } catch (error) {
    console.error('Error in register:', error);
    return res.status(500).json({ message: 'An error occurred while processing your registration' });
  }
};

// Verify Email (using token)
const verifyEmail = async (req, res) => {
  const { token } = req.query;

  if (!token) {
    return res.status(400).json({ message: 'Token is required.' });
  }

  try {
    // Find the user by the verification token
    const user = await User.findOne({
      where: { verificationToken: token },
      include: { model: Customer, as: 'customer' },
    });

    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired verification token.' });
    }

    // Check if the token has expired (e.g., 24 hours expiry)
    if (new Date() > new Date(user.tokenExpiry)) {
      return res.status(400).json({ message: 'Verification token has expired. Please request a new one.' });
    }

    // Mark the customer as verified
    await Customer.update(
      { verified: true },
      { where: { userId: user.id } }
    );

    // Clear the verification token and expiry from the user
    await User.update(
      { verificationToken: null, tokenExpiry: null },
      { where: { id: user.id } }
    );

    // Update orders to "confirmed"
    await Order.update(
      { status: 'confirmed' },
      { where: { customerId: user.id, status: 'pending' } }
    );

    // Redirect to a success page
    res.redirect(`${process.env.REDIRECT_URL}/success?verified=true`); // Redirect to a success page (customize URL)

  } catch (error) {
    console.error('Error in verifyEmail:', error);
    res.status(500).json({ message: 'An error occurred while verifying your email.' });
  }
};

/// Get All Customers with Search
const getAllCustomers = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '' } = req.query;

    const offset = (page - 1) * limit;

    // Build search conditions
    const searchConditions = {
      role: 'CUSTOMER',
    };

    if (search) {
      searchConditions[Op.or] = [
        { fullName: { [Op.like]: `%${search}%` } },
        { email: { [Op.like]: `%${search}%` } },
      ];
    }

    const customers = await User.findAndCountAll({
      where: searchConditions,
      include: {
        model: Customer,
        as: 'customer',
      },
      limit,
      offset,
    });

    return res.status(200).json({
      data: customers.rows,
      total: customers.count, 
      page: parseInt(page),
      totalPages: Math.ceil(customers.count / limit),
    });
  } catch (error) {
    console.error('Error in getAllCustomers:', error);
    return res.status(500).json({ message: 'An error occurred while fetching customers' });
  }
};

const getCustomer = async (req, res) => {
  try {
    const { userId } = req.params; 

    const user = await User.findOne({
      where: { id: userId },
      include: { model: Customer, as: 'customer' },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const { password: _, verificationToken: __, tokenExpiry: ___, ...userData } = user.toJSON();
    const customerData = user.customer ? user.customer.toJSON() : {};

    return res.status(200).json({
      user: { ...userData, customer: customerData },
    });
  } catch (error) {
    console.error('Error in getCustomer:', error);
    return res.status(500).json({ message: 'An error occurred while fetching customer details' });
  }
};

module.exports = { register, verifyEmail, getAllCustomers, getCustomer };
