'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('OrderItems', {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4,
      },
      order_id: {
        type: Sequelize.UUID,  // Change to UUID to match the 'id' in Order model
        allowNull: false,
        references: {
          model: 'Orders', // Ensure this matches the table name of the Order model
          key: 'id',
        },
      },
      product_id: {
        type: Sequelize.UUID,  // Change to UUID to match the 'id' in Product model
        allowNull: false,
        references: {
          model: 'Products', // Ensure this matches the table name of the Product model
          key: 'id',
        },
      },
      quantity: {
        type: Sequelize.INTEGER,
        allowNull: false,  // Assuming quantity is required
      },
      total: {
        type: Sequelize.FLOAT,
        allowNull: false,  // Assuming total is required
      },
      vat: {
        type: Sequelize.FLOAT,
      },
      subtotal: {
        type: Sequelize.FLOAT,
        allowNull: false,  // Assuming subtotal is required
      },
      warehouse_id: {
        type: Sequelize.UUID,  // Change to UUID to match the 'id' in Warehouse model
        allowNull: false,
        references: {
          model: 'Warehouses', // Ensure this matches the table name of the Warehouse model
          key: 'id',
        },
      },
      createdAt: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
    });

    // Optionally, you can add an index on order_id for better performance on queries
    await queryInterface.addIndex('OrderItems', ['order_id']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('OrderItems');
  }
};
