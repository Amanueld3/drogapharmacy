'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.bulkInsert('Banners', [{
      title: 'Welcome to Drogapharmacy',
      description: 'Your trusted source for quality medicine.',
      imagePath: 'uploads/banners/banner1.jpg',
      createdAt: new Date(),
      updatedAt: new Date()
    }]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete('Banners', null, {});
  }
};
