'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Rewards', {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4,
      },
      reward_name: {
        type: Sequelize.STRING,
        allowNull: false, // Assuming the reward name is required
      },
      description: {
        type: Sequelize.STRING,
        allowNull: true, // Description is optional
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

    // Optionally, you can add an index for the reward_name column
    await queryInterface.addIndex('Rewards', ['reward_name']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('Rewards');
  }
};
