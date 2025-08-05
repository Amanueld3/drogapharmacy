'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('ProductCategories', {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4,
      },
      odooId: {
        type: Sequelize.INTEGER,
        unique: true,
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false,  // Assuming name is required
      },
      isTaxable: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,  // Assuming isTaxable defaults to true
      },
      status: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,  // Default value for status
      },
      image: {
        type: Sequelize.STRING,
      },
      custom_name: {
        type: Sequelize.STRING,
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

    // Optionally, you can add an index on odooId for better performance on queries
    await queryInterface.addIndex('ProductCategories', ['odooId']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('ProductCategories');
  }
};
