const { up: seedLocations } = require('./20250324062932-demo-location');
const { up: seedUsers } = require('./20250324062958-users');

const runSeeders = async (queryInterface, Sequelize) => {
  try {
    console.log('Starting to seed the database...');
    
    await seedLocations(queryInterface, Sequelize);
    console.log('Locations seeded successfully!');
    
    await seedUsers(queryInterface, Sequelize);
    console.log('Users seeded successfully!');
    
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};

module.exports = runSeeders;
