'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('LoyaltyTiers', {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4,
      },
      tier_name: {
        type: Sequelize.STRING,
        allowNull: false, // Assuming the tier name is required
      },
      min_points: {
        type: Sequelize.INTEGER,
        allowNull: false, // Assuming min_points is required
      },
      reward_id: {
        type: Sequelize.UUID,  // Ensure this is the same as the type of 'id' in the Reward model
        references: {
          model: 'Rewards', // Ensure the Rewards table name is plural
          key: 'id',
        },
        allowNull: false, // Assuming reward_id is required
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

    // Optionally, you can add an index on reward_id for better performance on queries
    await queryInterface.addIndex('LoyaltyTiers', ['reward_id']);
  },

/*************  ✨ Codeium Command ⭐  *************/
    /**
     * Revert the changes made in the up migration.
     *
     * Reverts the creation of the LoyaltyTiers table.
     *
     * @param {QueryInterface} queryInterface - The Sequelize QueryInterface
     * @param {Sequelize} Sequelize - The Sequelize constructor
     */
/******  189e67d0-7a9c-47cd-9c22-acb81d53aea9  *******/  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('LoyaltyTiers');
  }
};
