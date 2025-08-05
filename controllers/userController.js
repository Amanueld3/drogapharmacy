const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Customer, Location } = require('../models');
const { paginate } = require('../helpers/paginate');
const { Sequelize } = require('sequelize');

// Register user
const registerUser = async (req, res) => {
  const { email, password, fullName, role, locationId, phoneNumber } = req.body;

  let image;
  if (req.file) {
    image = req.file.path;
  }

  try {
    // Default role to 'CUSTOMER' if not provided
    const userRole = role || 'CUSTOMER';  // Default role is 'CUSTOMER' if not provided

    // Prevent 'SUPER_ADMIN' creation
    if (userRole === 'SUPER_ADMIN') {
      return res.status(400).json({ message: 'You are not authorized to create a super admin' });
    }

    if (userRole === 'CUSTOMER') {
      const customerExists = await Customer.findOne({ where: { phoneNumber } });
      if (customerExists) {
        return res.status(400).json({ message: 'Phone number is already registered' });
      }
    }

    if (userRole === 'BRANCH_MANAGER' && !locationId) {
      return res.status(400).json({ message: 'Location ID is required for branch managers' });
    }

    // Check if the user already exists
    const userExists = await User.findOne({ where: { email } });
    if (userExists) {
      return res.status(400).json({ message: 'Email is already registered' });
    }

    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user with the specified role
    const user = await User.create({
      email,
      fullName,
      password: hashedPassword,
      role: userRole,
      image,
      locationId: userRole === 'BRANCH_MANAGER' ? locationId : null,
    });

    // If the user is a customer, create a related customer record
    if (userRole === 'CUSTOMER') {
      await Customer.create({
        phoneNumber,
        userId: user.id, // Link customer to the user
      });
    }

    // Exclude the password from the response
    const { password: _, ...userWithoutSensitiveData } = user.get();

    // Return response with the user data (excluding sensitive fields)
    res.status(201).json({
      message: 'User registered successfully',
      userData:userWithoutSensitiveData
    });

  } catch (error) {
    console.error('Error during registration:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get user by ID
const getUserById = async (req, res) => {
  const { id } = req.params;
  try {
    const user = await User.findOne({
      where: { id },
      include: {
        model: Customer,
        as: 'customer', 
      },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(user);
  } catch (error) {
    console.error('Error in getUserById:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
};

// Get all users
const getUsers = async (req, res) => {
  try {
    const { limit, offset } = paginate(req);

    const users = await User.findAll({
      include: {
        model: Customer,
        as: 'customer', 
      },
      offset: offset,
      limit: limit,
    });

    const totalCount = await User.count();

    res.status(200).json({
      data: users,
      totalCount,
      limit,
      offset,
    });
  } catch (error) {
    console.error('Error in getUsers:', error);
    res.status(500).json({ message: 'An error occurred while fetching users' });
  }
};

// Update user
const updateUser = async (req, res) => {
  const { id } = req.params;
  const { email, password, role, fullName, phoneNumber, address, gender, loyaltyTierId, locationId } = req.body;

  let image;
  if (req.file) {
    image = req.file.path;
  }

  try {
    const user = await User.findOne({
      where: { id },
      include: {
        model: Customer,
        as: 'customer', 
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'CUSTOMER' && !user.customer) {
      return res.status(404).json({ message: 'Customer data not found' });
    }

    // If a new password is provided, hash it
    let hashedPassword = user.password;
    if (password) {
      hashedPassword = await bcrypt.hash(password, 10);
    }

    // Prepare data to update
    const dataToUpdate = {
      fullName: fullName || user.fullName,
      email: email || user.email,
      password: hashedPassword,
      role: role || user.role,
      locationId: locationId || user.locationId,
    };

    if (image) {
      dataToUpdate.image = image;
    }

    // Update the user and associated customer data
    const updatedUser = await user.update(dataToUpdate);

    if (user.customer) {
      await user.customer.update({
        phoneNumber: phoneNumber || user.customer.phoneNumber,
        address: address || user.customer.address,
        gender: gender || user.customer.gender,
        loyaltyTierId: loyaltyTierId || user.customer.loyaltyTierId,
      });
    }

    res.status(200).json({ message: 'User updated successfully', updatedUser });
  } catch (error) {
    console.error('Error in updateUser:', error);
    res.status(500).json({ message: 'An error occurred while updating the user' });
  }
};

// Delete user by ID
const deleteUser = async (req, res) => {
  const { id } = req.params;

  try {
    const user = await User.findOne({
      where: { id },
      include: {
        model: Customer,
        as: 'customer',
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.customer) {
      await user.customer.destroy();  // Delete related customer data
    }

    await user.destroy();  // Delete the user

    res.status(200).json({ message: 'User and related customer deleted successfully' });
  } catch (error) {
    console.error('Error in deleteUser:', error);
    res.status(500).json({ message: 'An error occurred while deleting the user' });
  }
};

// Get user data
const getUserData = async (req, res) => {
  try {
    const userId = req.userId;

    // Fetch the user data
    const user = await User.findOne({
      where: { id: userId },
      include: [
        { model: Customer, as: 'customer' },  // Add 'as' with the alias used in the association
        { model: Location, as: 'location' },  // If you have an alias for Location, use it here
      ],
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Exclude sensitive information (password, verification token)
    const { password, verificationToken, tokenExpiry, ...userData } = user.toJSON();

    return res.status(200).json({ message: 'User data retrieved successfully', user: userData });
  } catch (error) {
    console.error('Error fetching user data:', error);
    return res.status(500).json({ message: 'Failed to fetch user data' });
  }
};

const getBranchManagers = async (req, res) => {
  const { limit, offset } = paginate(req);

  try {
    // Find all branch managers
    const branchManagers = await User.findAll({
      where: {
        role: 'BRANCH_MANAGER'
      },
      include: [
        { 
          model: Customer, 
          as: 'customer', // Specify the alias used in the association
        },
        { 
          model: Location, 
          as: 'location', // Make sure to specify the correct alias for Location if needed
        },
      ],
      limit,  // Apply limit for pagination
      offset, // Apply offset for pagination
    });

    // Get total count of branch managers for pagination
    const totalCount = await User.count({
      where: {
        role: 'BRANCH_MANAGER'
      }
    });

    res.status(200).json({
      data: branchManagers,
      totalCount,
      limit,
      offset,
    });
  } catch (error) {
    console.error('Error in getBranchManagers:', error);
    res.status(500).json({ message: 'An error occurred while fetching branch managers' });
  }
};


// Update a Branch Manager
const updateBranchManager = async (req, res) => {
  const { email, fullName, password, locationId, role, image } = req.body;
  const { managerId } = req.params; // The manager ID to be updated, passed as a URL parameter

  try {
    // Find the branch manager by ID
    const manager = await User.findOne({
      where: { id: managerId },
      include: [
        { model: Customer, as: 'customer' },  // Include related customer data with alias 'customer'
      ],
    });

    if (!manager) {
      return res.status(404).json({ message: 'Branch Manager not found' });
    }

    // Ensure the role is 'BRANCH_MANAGER'
    if (manager.role !== 'BRANCH_MANAGER') {
      return res.status(400).json({ message: 'User is not a branch manager' });
    }

    // Validate if the locationId is required for branch managers
    if (role === 'BRANCH_MANAGER' && !locationId) {
      return res.status(400).json({ message: 'Location ID is required for branch managers' });
    }

    // Prepare updated user data
    const updatedUserData = {
      email: email || manager.email, // Use the current email if not provided
      role: role || manager.role, // Use the current role if not provided
      fullName: fullName || manager.fullName, // Update fullName if provided
      locationId: locationId || manager.locationId, // Update location if provided
      image: image || manager.image, // Update image if provided
    };

    // Hash the password if provided
    if (password) {
      updatedUserData.password = await bcrypt.hash(password, 10);
    }

    // Update the branch manager record
    const updatedManager = await manager.update(updatedUserData);

    // Use toJSON() to ensure Sequelize model is properly serialized
    const managerData = updatedManager.toJSON();

    // Manually remove the password and handle customer data separately to avoid circular reference
    const { password: _, customer, ...updatedData } = managerData;

    // If customer data exists, include it in the response separately to avoid circular reference
    const managerResponse = {
      ...updatedData,
      customer: customer ? {
        id: customer.id,
        phoneNumber: customer.phoneNumber,
        address: customer.address,
        loyaltyTierId: customer.loyaltyTierId,
        gender: customer.gender,
        verified: customer.verified,
        loyaltyPoints: customer.loyaltyPoints,
      } : null
    };

    // Return updated data without circular references
    res.status(200).json({
      message: 'Branch Manager updated successfully',
      manager: managerResponse, // Return updated manager data excluding circular references
    });

  } catch (error) {
    console.error('Error during branch manager update:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { getUserById, registerUser, getUsers, updateUser, deleteUser, getUserData, getBranchManagers, updateBranchManager };
