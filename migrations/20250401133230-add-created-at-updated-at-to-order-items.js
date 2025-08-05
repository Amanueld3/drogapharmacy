'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('OrderItems', 'created_at', {
      type: Sequelize.DATE,
      defaultValue: Sequelize.NOW,
      allowNull: false, // Ensuring this field is required
    });

    await queryInterface.addColumn('OrderItems', 'updated_at', {
      type: Sequelize.DATE,
      defaultValue: Sequelize.NOW,
      allowNull: false, // Ensuring this field is required
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('OrderItems', 'created_at');
    await queryInterface.removeColumn('OrderItems', 'updated_at');
  }
};
