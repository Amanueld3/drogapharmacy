const { Banner } = require('../models');

const getBanner = async (req, res) => {
  try {
    const banner = await Banner.findOne({ order: [['createdAt', 'DESC']] });
    if (!banner) {
      return res.status(404).json({ message: 'No banner found' });
    }
    res.json(banner);
  } catch (error) {
    console.error('Error fetching banner:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const createBanner = async (req, res) => {
  const { image, description, title } = req.body;
  if (!image || !description || !title) {
    return res.status(400).json({ message: 'All fields are required' });
  }

  try {
    const banner = await Banner.create({
      imagePath: image,
      description,
      title,
    });
    res.status(201).json(banner);
  } catch (error) {
    console.error('Error creating banner:', error);
    res.status(500).json({ message: 'Internal server error' });
  }
};

module.exports = { getBanner, createBanner };
