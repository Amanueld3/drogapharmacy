'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Customers', {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4,
      },
      phoneNumber: {
        type: Sequelize.STRING,
        allowNull: true, // You can set it to false if phone number is required
      },
      address: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      loyaltyTierId: {
        type: Sequelize.INTEGER,
        allowNull: true, // Optional, set to false if required
      },
      gender: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      verified: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
      },
      loyaltyPoints: {
        type: Sequelize.INTEGER,
        defaultValue: 0,
      },
      createdAt: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      updatedAt: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.NOW,
      },
      userId: {
        type: Sequelize.UUID,  // Ensure this is UUID to match User model
        unique: true,
        allowNull: true,  // Can be false if you want it to be a required field
        references: {
          model: 'Users',  // Ensure this references the 'Users' table
          key: 'id',
        },
        onDelete: 'SET NULL',  // You can change this to CASCADE or other depending on your needs
      },
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Revert the changes
    await queryInterface.dropTable('Customers');
  },
};
