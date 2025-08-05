const { sequelize,Location, User, Customer, Product, Order, OrderItem, ProductCategory, Warehouse } = require('../models');
const { paginate } = require('../helpers/paginate');
const { Op } = require('sequelize');


const createOrder = async (req, res) => {
  const { order_items, order_status } = req.body;
  const userId = req.userId;
  const isVerified = req.isVerified;

  console.log('userID', userId);
  if (!userId) {
    return res.status(401).json({ message: 'Authorization required' });
  }

  try {
    // Fetch user and ensure customer exists
    const user = await User.findOne({
      where: { id: userId },
      include: [{
        model: Customer,
        as: 'customer',
      }],
    });

    if (!user || !user.customer) {
      return res.status(404).json({ message: 'User or customer not found.' });
    }

    const customer = user.customer;
    const userVerified = isVerified || user.customer.verified;
    let orderStatus = order_status || (userVerified ? 'confirmed' : 'pending');

    // Fetch products and include warehouse information
    const products = await Product.findAll({
      where: { isSellable: true, id: order_items.map(item => item.productId) },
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
    });

    if (!products || products.length === 0) {
      throw new Error('No products found in the database');
    }

    let totalAmount = 0;
    const orderItemsData = order_items.map(item => {
      const productId = item.productId;
      const product = products.find(p => p.id === productId);

      if (!product) {
        throw new Error(`Product not found for ID: ${productId}`);
      }

      if (product.price == null || product.price <= 0) {
        throw new Error(`Product price is invalid for ID: ${productId}`);
      }

      const subtotal = item.quantity * product.price;
      let vat = 0;
      if (product.category && product.category.isTaxable) {
        vat = subtotal * 0.1;
      }

      const total = subtotal + vat;
      totalAmount += total;

      return {
        product_id: product.id,
        quantity: item.quantity,
        total,
        vat,
        subtotal,
        warehouse_id: product.warehouseId,
      };
    });

    console.log("Total Amount before saving order:", totalAmount);
    const warehouseIds = orderItemsData.map(item => item.warehouse_id);
    const uniqueWarehouseIds = new Set(warehouseIds);
    
    if (uniqueWarehouseIds.size > 1) {
      return res.status(400).json({ message: 'All items must belong to the same warehouse' });
    }

    // Create the order and then add items to it
    const result = await sequelize.transaction(async (t) => {
      const order = await Order.create({
        status: orderStatus,
        customerId: user.customer.id,
        total_amount: totalAmount, // Pass the correct value
      }, { transaction: t });

      const orderId = order.id;
      const orderItemsWithOrderId = orderItemsData.map(item => ({
        ...item,
        orderId: orderId, // Set the orderId to the new order ID
      }));

      // Create the order items
      await OrderItem.bulkCreate(orderItemsWithOrderId, { transaction: t });

      return order;
    });

    res.status(201).json({
      message: 'Order created successfully',
      order_id: result.id,
      total_amount: totalAmount,
      order_items: orderItemsData,
      customer: userId,
      customer_id: customer.id,
      user_email: user.email,
      order_status: orderStatus,
    });
  } catch (error) {
    console.error('Error creating order:', error.message);
    res.status(500).json({ error: 'Failed to create order', details: error.message });
  }
};

const confirmEmailAndUpdateOrderStatus = async (req, res) => {
  const { userId, orderId } = req.body;

  try {
    const user = await User.findOne({
      where: { id: userId },
      include: { customer: true },
    });

    if (!user || !user.customer || user.customer.verified !== true) {
      return res.status(400).json({ message: 'User is not verified' });
    }

    const updatedOrder = await Order.update(
      { status: 'confirmed' },
      { where: { id: orderId } }
    );

    res.status(200).json({
      message: 'Order status updated to confirmed',
      order: updatedOrder,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to update order status' });
  }
};

const updateOrderStatus = async (req, res) => {
  const { orderId } = req.params;
  const { newStatus } = req.body;

  console.log("Received orderId:", orderId);

  const validStatuses = ['created', 'pending', 'confirmed', 'canceled', 'pickedUp'];
  if (!validStatuses.includes(newStatus)) {
    return res.status(400).json({ error: 'Invalid status value' });
  }

  try {
    const order = await Order.findOne({ where: { id: orderId } });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const validTransitions = {
      created: ['pending'],
      pending: ['confirmed', 'canceled'],
      confirmed: ['canceled', 'pickedUp'],
      canceled: [],
      pickedUp: [],
    };

    if (!validTransitions[order.status].includes(newStatus)) {
      return res.status(400).json({ error: `Invalid status transition from ${order.status} to ${newStatus}` });
    }

    const updatedOrder = await Order.update(
      { status: newStatus },
      { where: { id: orderId } }
    );

    res.status(200).json({
      message: `Order status updated to ${newStatus}`,
      updatedOrder,
    });
  } catch (error) {
    console.error('Error occurred:', error);
    res.status(500).json({ error: 'Failed to update order status', details: error.message });
  }  
};

// Helper function for UUID validation
const isValidUUID = (id) => {
  const regex = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
  return regex.test(id);
};

const updateOrder = async (req, res) => {
  const { orderId } = req.params; 
  
  console.log('Received orderId:', orderId); 

  if (!orderId) {
    return res.status(400).json({ error: 'Order ID is required' });
  }

  if (!isValidUUID(orderId)) {
    return res.status(400).json({ error: 'Invalid order ID format' });
  }

  try {
    // Fetch order using Sequelize
    const order = await Order.findOne({
      where: { id: orderId }
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    const { status } = req.body;
    const validStatuses = ['created', 'pending', 'confirmed', 'canceled'];
    if (status && !validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status value' });
    }

    // Update order status if provided, or retain current status
    const updatedOrder = await order.update({
      status: status || order.status,
    });

    return res.status(200).json({
      message: 'Order updated successfully',
      order_id: updatedOrder.id,
      status: updatedOrder.status,
    });
  } catch (error) {
    console.error('Error updating order:', error);
    return res.status(500).json({ error: 'Failed to update order' });
  }
};

const cancelOrder = async (req, res) => {
  const { orderId } = req.body; 

  if (!orderId) {
    return res.status(400).json({ error: 'Order ID is required' });
  }

  try {
    // Find the order to cancel
    const order = await Order.findOne({
      where: { id: orderId }
    });

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Update the order status to 'cancelled'
    await order.update({
      status: 'canceled',
    });

    res.status(200).json({ message: 'Order cancelled successfully' });
  } catch (error) {
    console.error('Error cancelling order:', error);
    res.status(500).json({ error: 'Failed to cancel order' });
  }
};

const getOrdersByUser = async (req, res) => {
  const userId = req.userId; 
  
  if (!userId) {
    return res.status(401).json({ message: 'Authorization required' });
  }

  try {
    const user = await User.findOne({
      where: { id: userId },
      include: [{
        model: Customer,
        as: 'customer',  
      }],
    });

    if (!user || !user.customer) {
      return res.status(404).json({ message: 'User or customer not found.' });
    }

    const customerId = user.customer.id;

    const orders = await Order.findAll({
      where: { customerId: customerId },
      include: [
        {
          model: Customer,
          where: { id: customerId }, 
          include: [
            {
              model: User,
              attributes: ['fullName'],
            },
          ],
        },
        {
          model: OrderItem,
          attributes: ['product_id', 'quantity', 'subtotal', 'vat', 'total'],
          include: [
            {
              model: Product,
              attributes: ['name'], // Ensure the product name is included
            },
          ],
        },
      ],
    });

    const formattedOrders = orders.map(order => ({
      order_id: order.id,
      order_status: order.status,
      total_amount: order.total_amount,
      order_items: order.OrderItems.map(item => ({
        product_id: item.product_id,
        product_name: item.Product?.name || null, // Add the product name here
        quantity: item.quantity,
        subtotal: item.subtotal,
        vat: item.vat,
        total: item.total,
      })),
      user_name: order.Customer.User?.fullName || null,
    }));

    res.status(200).json({
      data: formattedOrders,
      totalCount: orders.length,
    });
  } catch (error) {
    console.error('Error fetching user orders:', error);
    res.status(500).json({ error: 'Failed to fetch orders', details: error.message });
  }
};




const getOrders = async (req, res) => {
  const { limit, offset } = paginate(req); // Get pagination parameters
  const { startDate, endDate } = req.query;

  let dateFilter = {};
  if (startDate) {
    dateFilter.createdAt = {
      [Op.gte]: new Date(startDate), // Filter orders created after or on the start date
    };
  }
  if (endDate) {
    dateFilter.createdAt = dateFilter.createdAt || {};
    dateFilter.createdAt[Op.lte] = new Date(endDate); // Filter orders created before or on the end date
  }

  try {
    // Fetch all orders with pagination, including order items and related customer/user data
    const orders = await Order.findAll({
      where: dateFilter, // Apply date filter if provided
      offset,            // Pagination skip
      limit,             // Pagination limit
      include: [
        {
          model: Customer,
          include: [
            {
              model: User, // Include user to fetch user-related data like email
            },
          ],
        },
        {
          model: OrderItem, // Include order items for detailed info
        },
      ],
    });

    // Get the total count of orders for pagination purposes with the same date filters applied
    const totalCount = await Order.count({
      where: dateFilter, // Apply date filter if provided
    });

    // Format the orders to include customer and order item details
    const formattedOrders = orders.map(order => ({
      order_id: order.id,
      order_status: order.status,
      total_amount: order.totalAmount,
      customer_id: order.customerId,
      user_email: order?.customer?.User?.email || null,  // Fetch user email if exists
      order_items: order.OrderItems.map(item => ({
        product_id: item.productId,
        quantity: item.quantity,
        subtotal: item.subtotal,
        vat: item.vat,
        total: item.total,
      })),
    }));

    res.status(200).json({
      data: formattedOrders,
      totalCount,   // Total number of orders
      limit,        // Limit of results per page
      offset,       // Offset for pagination
    });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ error: 'Failed to fetch orders' });
  }
};

const getOrdersByLocation = async (req, res) => {
  try {
    const { location } = req.user; 

    const orders = await Order.findAll({
      include: [
        {
          model: OrderItem,
          required: true, 
          include: [
            {
              model: Warehouse,
              as:'Warehouse',
              where: { locationId: location }, 
              required: true, 
            },
            {
              model: Product,
              attributes: ['name'],
            }
          ]
        },{
        model: Customer,
        attributes: ['phoneNumber'],
        include: [
          {
            model: User,  
            attributes: ['fullName'], 
          },
        ]
      }
      ],
    });

    return res.status(200).json({ orders });
  } catch (error) {
    console.error('Error fetching orders:', error);
    return res.status(500).json({ message: 'An error occurred while fetching orders' });
  }
};


module.exports = { createOrder, updateOrder, cancelOrder, getOrdersByUser, updateOrderStatus, getOrders,getOrdersByLocation };
