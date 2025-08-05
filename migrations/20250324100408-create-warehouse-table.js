'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Warehouses', {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4,
      },
      odooId: {
        type: Sequelize.INTEGER,
        unique: true,
      },
      status: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false,  // Assuming you want the name to be mandatory
      },
      custom_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      locationId: {
        type: Sequelize.STRING,
        allowNull: true, // Assuming this is not mandatory, adjust based on your needs
      },
      updatedAt: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      createdAt: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      }
    });

    // You may also want to add an index for the `locationId` if frequently queried
    await queryInterface.addIndex('Warehouses', ['locationId']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('Warehouses');
  }
};
