const {Sequelize, Warehouse, Product, Location } = require('../models');

// Get all Warehouses
const getWarehouses = async (req, res) => {
  try {
    // Fetch warehouses whose name contains either "stock" or "store"
    const warehouses = await Warehouse.findAll({
      where: {
        [Sequelize.Op.or]: [
          { name: { [Sequelize.Op.like]: '%stock%' } },  // Case-insensitive search for "stock"
          { name: { [Sequelize.Op.like]: '%store%' } },  // Case-insensitive search for "store"
        ]
      },
      include: [
        { model: Product, attributes: ['id', 'name'] },  // Optional: Include products related to the warehouse
        { model: Location, attributes: ['id', 'name'] },  // Optional: Include location details
      ],
    });

    if (warehouses.length === 0) {
      return res.status(404).json({ message: "No warehouses with 'stock' or 'store' in the name found" });
    }

    res.status(200).json(warehouses);
  } catch (error) {
    console.error("Error fetching warehouses:", error);
    res.status(500).json({ error: "Failed to fetch warehouses" });
  }
};

// Get a Warehouse by ID
const getWarehouseById = async (req, res) => {
  const { warehouseId } = req.params;

  try {
    const warehouse = await Warehouse.findOne({
      where: { id: warehouseId },
      include: [
        { model: Product, attributes: ['id', 'name'] }, // Include products related to this warehouse
        { model: Location, attributes: ['id', 'name'] }, // Include location data
      ],
    });

    if (!warehouse) {
      return res.status(404).json({ message: "Warehouse not found" });
    }

    res.status(200).json(warehouse);
  } catch (error) {
    console.error("Error fetching warehouse by ID:", error);
    res.status(500).json({ message: "Failed to fetch warehouse" });
  }
};

module.exports = {
  getWarehouses,
  getWarehouseById,
};
