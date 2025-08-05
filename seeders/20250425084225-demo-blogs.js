const { Blog, BlogCategory } = require('../models');

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // First find or create blog categories
    const categories = await BlogCategory.bulkCreate([
      { name: 'Technology', },
      { name: 'Health' },
      { name: 'Business' }
    ], { returning: true });

    // Create blog posts
    await Blog.bulkCreate([
      {
        description: 'The Future of AI in Healthcare',
        link: 'https://example.com/ai-healthcare',
        blogcategoryId: categories[0].id,
        images: [
          'https://example.com/images/ai-health1.jpg',
          'https://example.com/images/ai-health2.jpg'
        ]
      },
      {
        description: '10 Tips for Better Sleep',
        link: 'https://example.com/sleep-tips',
        blogcategoryId: categories[1].id,
        images: [
          'https://example.com/images/sleep-well.jpg'
        ]
      },
      {
        description: 'Remote Work Trends in 2023',
        link: 'https://example.com/remote-work',
        blogcategoryId: categories[2].id,
        images: []
      }
    ]);

    console.log('Blogs seeded successfully!');
  },

  down: async (queryInterface, Sequelize) => {
    await Blog.destroy({ where: {}, truncate: true });
    await BlogCategory.destroy({ where: {}, truncate: true });
    console.log('Blogs and categories removed!');
  }
};
