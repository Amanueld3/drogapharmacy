'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Orders', {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4,
      },
      customerId: {
        type: Sequelize.UUID,  // Ensure this is UUID to match the 'id' in Customers table
        allowNull: false,  // Assuming customerId is required
        references: {
          model: 'Customers',  // Ensure the table name is correct
          key: 'id',
        },
      },
      total_amount: {
        type: Sequelize.FLOAT,
        allowNull: false,  // Assuming total_amount is required
      },
      status: {
        type: Sequelize.STRING,
        allowNull: false,  // Assuming status is required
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

    // Optionally, you can add an index on customerId for better performance on queries
    await queryInterface.addIndex('Orders', ['customerId']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('Orders');
  }
};
