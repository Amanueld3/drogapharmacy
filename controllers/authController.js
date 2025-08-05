const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User, Customer } = require('../models');

// Login handler
const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Find the user by email and include the customer data if available
    const user = await User.findOne({
      where: { email },
      include: { model: Customer, as: 'customer' }, // Include customer association
    });

    if (!user) {
      return res.status(400).json({ message: 'User Not Found' });
    }

    // Only check if the user is a customer and if they are verified
    if (user.customer && !user.customer.verified) {
      return res.status(400).json({ message: 'Please verify your email before logging in.' });
    }

    // Compare the password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Generate a JWT token
    const token = jwt.sign(
      { id: user.id, role: user.role, location: user.locationId },
      process.env.JWT_SECRET,
      { expiresIn: '1h' }  // Token expiry time
    );

    res.status(200).json({ message: 'Logged in successfully', token, user });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Change Password handler
const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  if (!req.userId) {
    return res.status(401).json({ message: 'User not authenticated' });
  }

  try {
    const user = await User.findByPk(req.userId); // Using findByPk since we're looking by userId (primary key)
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await user.update({ password: hashedPassword });  // Updating the password

    return res.status(200).json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'Server error' });
  }
};

module.exports = { login, changePassword };
