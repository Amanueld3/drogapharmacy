'use strict';

const { hash } = require('bcrypt');
const { User, Location, Sequelize } = require('../models');

const users = [
  { email: 'superadmin@gmail.com', password: 'password123', role: 'SUPER_ADMIN' },
  { fullName: 'Wendimagegn Eshetu', email: 'manager@sarbet.com', password: 'password123', role: 'BRANCH_MANAGER' },
  { fullName: 'Zeyineba Sani', email: 'manager@betel.com', password: 'password123', role: 'BRANCH_MANAGER' },
  { fullName: 'Eyob', email: 'manager@figa.com', password: 'password123', role: 'BRANCH_MANAGER' },
  { fullName: 'Nuredin Shiferaw', email: 'manager@ayat.com', password: 'password123', role: 'BRANCH_MANAGER' },
  { fullName: 'Koricho Balcha', email: 'manager@adama.com', password: 'password123', role: 'BRANCH_MANAGER' },
  { fullName: 'Sara Dawit', email: 'manager@lebu.com', password: 'password123', role: 'BRANCH_MANAGER' },
  { fullName: 'Hirut Kebede', email: 'manager@megenagna.com', password: 'password123', role: 'BRANCH_MANAGER' },
  { fullName: 'Aksumawit Girmay', email: 'manager@semenmazegaja.com', password: 'password123', role: 'BRANCH_MANAGER' },
  { fullName: 'Hillina Meles', email: 'manager@paulos.com', password: 'password123', role: 'BRANCH_MANAGER' },
  { fullName: 'Edilawit', email: 'manager@kazanchis.com', password: 'password123', role: 'BRANCH_MANAGER' },
  { fullName: 'Sidise', email: 'manager@jemo.com', password: 'password123', role: 'BRANCH_MANAGER' },
  { fullName: 'Sadat Dedefo', email: 'manager@shashemene.com', password: 'password123', role: 'BRANCH_MANAGER' },
  { fullName: 'Seifu Megersa', email: 'manager@hawassa.com', password: 'password123', role: 'BRANCH_MANAGER' },
  { fullName: 'Frezewud', email: 'manager@adama.com', password: 'password123', role: 'BRANCH_MANAGER' }
];

module.exports = {
  async up(queryInterface, Sequelize) {
    // Hash all user passwords
    const hashedUsers = await Promise.all(
      users.map(async (user) => {
        const hashedPassword = await hash(user.password, 10);
        return { ...user, password: hashedPassword };
      })
    );

    // Loop over the users to create them and assign locationId for branch managers
    for (let user of hashedUsers) {
      // Only for branch managers, find the corresponding location
      if (user.role === 'BRANCH_MANAGER') {
        const branchName = user.email.split('@')[1].split('.')[0]; // Get the branch name from the email (e.g., sarbet from manager@sarbet.com)

        // Find the location based on the branch name
        const location = await Location.findOne({
          where: { name: { [Sequelize.Op.like]: `%${branchName}%` } }
        });

        if (location) {
          // Attach the locationId to the user
          user.locationId = location.id;
        } else {
          console.log(`Location for ${user.email} not found!`);
        }
      }

      // Create the user if it doesn't exist
      await User.findOrCreate({
        where: { email: user.email },
        defaults: { ...user },
      });
    }

    console.log('User seeding process completed!');
  },

  async down(queryInterface, Sequelize) {
    // Revert user seeding
    await queryInterface.bulkDelete('Users', null, {});
    console.log('User seeding undone!');
  }
};
