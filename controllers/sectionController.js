const { Section, Product } = require('../models');

// Create a new Section
const createSection = async (req, res) => {
  const { title, description, isActive, productId } = req.body;

  const activeStatus = isActive === 'true';  // If isActive is 'true', set activeStatus to true, otherwise false

  let image;
  if (req.file) {
    image = req.file.path;
  }

  if (activeStatus) {
    const activeSection = await Section.findOne({
      where: {
        productId: productId,
        isActive: true,
      },
    });

    if (activeSection) {
      return res.status(400).json({ message: "There can only be one active section at a time for this product." });
    }
  }

  if (!title || !description || !productId) {
    return res.status(400).json({ message: "Title, description, and productId are required." });
  }

  try {
    const newSection = await Section.create({
      title,
      description,
      isActive: activeStatus,  
      image,  
      createdAt: new Date(),
      updatedAt: new Date(),
      productId,
    });

    res.status(201).json(newSection);
  } catch (error) {
    console.error("Error creating section:", error);
    res.status(500).json({ message: error.message });
  }
};

// Get all Sections
const getSections = async (req, res) => {
  try {
    const sections = await Section.findAll({
      include: {
        model: Product,
        as: 'product',  // Include related product data
      },
    });
    res.json(sections);
  } catch (error) {
    console.error("Error fetching sections:", error);
    res.status(500).json({ message: "Failed to fetch sections" });
  }
};

// Get Section by ID
const getSectionById = async (req, res) => {
  const { sectionId } = req.params;

  try {
    const section = await Section.findOne({
      where: {
        id: sectionId,
      },
      include: {
        model: Product,
        as: 'product',
      },
    });

    if (!section) {
      return res.status(404).json({ message: "Section not found" });
    }

    res.json(section);
  } catch (error) {
    console.error("Error fetching section by ID:", error);
    res.status(500).json({ message: "Failed to fetch section" });
  }
};

// Update Section
const updateSection = async (req, res) => {
  const { sectionId } = req.params;
  const { title, image, description, isActive, productId } = req.body;

  try {
    if (isActive) {
      const activeSection = await Section.findOne({
        where: {
          productId: productId,
          isActive: true,
        },
      });

      if (activeSection && activeSection.id !== sectionId) {
        await activeSection.update({ isActive: false });
      }
    }

    const updatedSection = await Section.update(
      {
        title,
        image,
        description,
        isActive,
        updatedAt: new Date(),
      },
      {
        where: {
          id: sectionId,
        },
        returning: true,
        plain: true,
      }
    );

    res.json(updatedSection[1]); // Returning the updated section object
  } catch (error) {
    console.error("Error updating section:", error);
    res.status(500).json({ message: error.message });
  }
};

// Delete Section
const deleteSection = async (req, res) => {
  const { sectionId } = req.params;

  try {
    const deletedSection = await Section.destroy({
      where: {
        id: sectionId,
      },
    });

    if (!deletedSection) {
      return res.status(404).json({ message: "Section not found" });
    }

    res.json({ message: "Section deleted successfully", sectionId });
  } catch (error) {
    console.error("Error deleting section:", error);
    res.status(500).json({ message: "Failed to delete section" });
  }
};

// Get Active Section
const getActiveSection = async (req, res) => {
  try {
    const activeSection = await Section.findOne({
      where: {
        isActive: true,
      },
    });

    if (!activeSection) {
      return res.status(404).json({ message: "No active section found" });
    }

    res.json(activeSection);
  } catch (error) {
    console.error("Error fetching active section:", error);
    res.status(500).json({ message: "Failed to fetch active section" });
  }
};

module.exports = {
  createSection,
  getSections,
  getSectionById,
  updateSection,
  deleteSection,
  getActiveSection,
};
