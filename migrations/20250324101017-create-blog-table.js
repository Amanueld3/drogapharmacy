'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Blogs', {
      id: {
        type: Sequelize.UUID,
        primaryKey: true,
        defaultValue: Sequelize.UUIDV4,
      },
      link: {
        type: Sequelize.STRING,
        allowNull: true, // This can be null based on your needs
      },
      description: {
        type: Sequelize.STRING,
        allowNull: true, // This can be null based on your needs
      },
      blogcategoryId: {
        type: Sequelize.UUID,
        references: {
          model: 'BlogCategories', // Ensure the table name is plural
          key: 'id',
        },
        allowNull: false, // Assuming the blog category is mandatory
      },
      images: {
        type: Sequelize.JSON, // Changed from JSONB to JSON for MySQL compatibility
        defaultValue: [], // Default is an empty array if no images
        allowNull: true, // Allow null if no images are provided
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

    // Optionally add an index for `blogcategoryId` if it's frequently queried
    await queryInterface.addIndex('Blogs', ['blogcategoryId']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('Blogs');
  }
};
