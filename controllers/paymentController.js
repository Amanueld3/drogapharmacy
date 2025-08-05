const { PaymentMethod, PaymentDetails, Order, Customer } = require('../models');

// Create payment method
const createPaymentMethod = async (req, res) => {
  const { name, status } = req.body;

  if (!name || typeof name !== 'string') {
    return res.status(400).send({ error: 'Payment method name is required and must be a string' });
  }

  if (status === undefined || typeof status !== 'boolean') {
    return res.status(400).send({ error: 'Payment method status is required and must be a boolean' });
  }

  try {
    const newPaymentMethod = await PaymentMethod.create({
      name,
      status,
    });

    return res.status(201).json(newPaymentMethod);
  } catch (error) {
    console.error(error);
    return res.status(500).send({ error: 'Internal server error' });
  }
};

// Get payment methods
const getPaymentMethods = async (req, res) => {
  try {
    const paymentMethods = await PaymentMethod.findAll();

    return res.status(200).json(paymentMethods);
  } catch (error) {
    console.error(error);
    return res.status(500).send({ error: 'Internal server error' });
  }
};

// Delete payment method
const deletePaymentMethod = async (req, res) => {
  const { id } = req.params;

  if (!id || typeof id !== 'string') {
    return res.status(400).send({ error: 'Payment method ID is required and must be a string' });
  }

  try {
    const deletedPaymentMethod = await PaymentMethod.destroy({
      where: { id },
    });

    if (!deletedPaymentMethod) {
      return res.status(404).send({ error: 'Payment method not found' });
    }

    return res.status(200).json({ message: 'Payment method deleted successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).send({ error: 'Internal server error' });
  }
};

// Create payment details
const payment = async (req, res) => {
  const { orderId, customerId, paymentMethodId, paymentStatus } = req.body;

  // Validate input data
  if (!orderId || !customerId || !paymentMethodId || !paymentStatus) {
    return res.status(400).json({ error: 'All fields (orderId, customerId, paymentMethodId, paymentStatus) are required.' });
  }

  const validStatuses = ['pending', 'failed', 'done'];
  if (!validStatuses.includes(paymentStatus)) {
    return res.status(400).json({ error: 'Invalid payment status. Accepted values are "pending", "failed", or "done".' });
  }

  try {
    // Check if the order, customer, and payment method exist
    const order = await Order.findByPk(orderId);
    if (!order) {
      return res.status(404).json({ error: 'Order not found.' });
    }

    const customer = await Customer.findByPk(customerId);
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found.' });
    }

    const paymentMethod = await PaymentMethod.findByPk(paymentMethodId);
    if (!paymentMethod) {
      return res.status(404).json({ error: 'Payment method not found.' });
    }

    const paymentDetails = await PaymentDetails.create({
      orderId,
      customerId,
      paymentMethodId,
      paymentStatus,
    });

    return res.status(201).json(paymentDetails);

  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { payment, createPaymentMethod, getPaymentMethods, deletePaymentMethod };
