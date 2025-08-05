const cron = require('node-cron');
const { Order } = require('../../models');  // Adjust based on your Sequelize models path

// Schedule a job to run every hour (you can adjust the frequency as needed)
cron.schedule('0 * * * *', async () => {  // This will run at the start of every hour
  console.log('Checking for pending orders older than 24 hours and 2 hours...');

  try {
    // Fetch orders with status 'pending' and older than 2 hours but less than 24 hours
    const ordersToCancel = await Order.findAll({
      where: {
        status: 'pending',
        created_at: {
          lt: new Date(Date.now() - 2 * 60 * 60 * 1000),  // Orders older than 2 hours
        },
      },
    });

    if (ordersToCancel.length > 0) {
      console.log(`Found ${ordersToCancel.length} pending orders to cancel.`);

      // Update the status of the orders to 'cancelled'
      await Order.update(
        { status: 'cancelled' },
        {
          where: {
            id: ordersToCancel.map(order => order.id),  // Update multiple orders
          },
        }
      );

      console.log(`Successfully cancelled ${ordersToCancel.length} orders.`);
    } else {
      console.log('No pending orders older than 2 hours found.');
    }

    // Fetch orders with status 'pending' and older than 24 hours
    const ordersToCancel24Hours = await Order.findAll({
      where: {
        status: 'pending',
        created_at: {
          lt: new Date(Date.now() - 24 * 60 * 60 * 1000),  // Orders older than 24 hours
        },
      },
    });

    if (ordersToCancel24Hours.length > 0) {
      console.log(`Found ${ordersToCancel24Hours.length} pending orders older than 24 hours to cancel.`);

      // Update the status of the orders to 'cancelled'
      await Order.update(
        { status: 'cancelled' },
        {
          where: {
            id: ordersToCancel24Hours.map(order => order.id),  // Update multiple orders
          },
        }
      );

      console.log(`Successfully cancelled ${ordersToCancel24Hours.length} orders.`);
    } else {
      console.log('No pending orders older than 24 hours found.');
    }

  } catch (error) {
    console.error('Error cancelling pending orders:', error.message);
  }
});
