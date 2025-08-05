'use strict';

const { v4: uuidv4 } = require('uuid'); // Importing the uuid package

/** @type {import('sequelize-cli').Migration} */

const locations = [
  { id: uuidv4(), latitude: 8.991415216101412, longitude: 38.73844406764147, name: 'Sarbet Branch', description: 'Droga pharmacy sarbet branch', createdAt: new Date(), updatedAt: new Date() },
  { id: uuidv4(), latitude: 9.004243213438789, longitude: 38.687662852299724, name: 'Bethel Branch', description: 'Droga pharmacy bethel branch', createdAt: new Date(), updatedAt: new Date() },
  { id: uuidv4(), latitude: 9.002608314542274, longitude: 38.83629723880603, name: 'Figa Branch', description: 'Droga pharmacy figa branch', createdAt: new Date(), updatedAt: new Date() },
  { id: uuidv4(), latitude: 9.020251183424598, longitude: 38.874243479287024, name: 'Ayat Branch', description: 'Droga pharmacy ayat branch', createdAt: new Date(), updatedAt: new Date() },
  { id: uuidv4(), latitude: 8.552386439487618, longitude: 39.27712349647075, name: 'Adama Branch', description: 'Droga pharmacy adama branch', createdAt: new Date(), updatedAt: new Date() },
  { id: uuidv4(), latitude: 8.552386439487618, longitude: 39.27712349647075, name: 'Lebu Branch', description: 'Droga pharmacy lebu branch', createdAt: new Date(), updatedAt: new Date() },
  { id: uuidv4(), latitude: 8.552386439487618, longitude: 39.27712349647075, name: 'Megenagna Branch', description: 'Droga pharmacy megenagna branch', createdAt: new Date(), updatedAt: new Date() },
  { id: uuidv4(), latitude: 8.552386439487618, longitude: 39.27712349647075, name: 'Semen mazegaja Branch', description: 'Droga pharmacy semen mazegaja branch', createdAt: new Date(), updatedAt: new Date() },
  { id: uuidv4(), latitude: 8.552386439487618, longitude: 39.27712349647075, name: 'Paulos Branch', description: 'Droga pharmacy paulos branch', createdAt: new Date(), updatedAt: new Date() },
  { id: uuidv4(), latitude: 8.552386439487618, longitude: 39.27712349647075, name: 'Kazanchis Branch', description: 'Droga pharmacy kazanchis branch', createdAt: new Date(), updatedAt: new Date() },
  { id: uuidv4(), latitude: 8.552386439487618, longitude: 39.27712349647075, name: 'Jemo Branch', description: 'Droga pharmacy jemo branch', createdAt: new Date(), updatedAt: new Date() },
  { id: uuidv4(), latitude: 8.552386439487618, longitude: 39.27712349647075, name: 'Shashemene Branch', description: 'Droga pharmacy shashemene branch', createdAt: new Date(), updatedAt: new Date() },
  { id: uuidv4(), latitude: 8.552386439487618, longitude: 39.27712349647075, name: 'Hawassa Branch', description: 'Droga pharmacy hawassa branch', createdAt: new Date(), updatedAt: new Date() },
  { id: uuidv4(), latitude: 8.552386439487618, longitude: 39.27712349647075, name: 'Adama Branch', description: 'Droga pharmacy adama branch', createdAt: new Date(), updatedAt: new Date() }
];

module.exports = {
  async up(queryInterface, Sequelize) {
    // For each location, check if it already exists based on name, and only insert if not present
    for (let location of locations) {
      const existingLocation = await queryInterface.rawSelect('Locations', {
        where: { name: location.name }
      }, ['id']);

      // Only insert if location doesn't already exist
      if (!existingLocation) {
        await queryInterface.bulkInsert('Locations', [location]);
        // console.log(`Location ${location.name} inserted.`);
      } else {
        // console.log(`Location ${location.name} already exists.`);
      }
    }
  },

  async down(queryInterface, Sequelize) {
    // Revert the insertions if needed
    await queryInterface.bulkDelete('Locations', null, {});
    console.log('Location seeding undone.');
  }
};
