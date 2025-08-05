const { Location, Warehouse, User } = require('../models');
const { paginate } = require('../helpers/paginate');

// Create Location
const createLocation = async (req, res) => {
  const { latitude, longitude, name, description, warehouseId } = req.body;

  try {
    // Check if the warehouse exists before creating the location
    const warehouse = await Warehouse.findByPk(warehouseId);

    if (!warehouse) {
      return res.status(404).json({ message: 'Warehouse not found' });
    }

    // Create a new location and associate it with the warehouse
    const newLocation = await Location.create({
      latitude,
      longitude,
      name,
      description,
    });

    // Associate the location with the warehouse
    await newLocation.addWarehouse(warehouse);

    res.status(201).json(newLocation);
  } catch (error) {
    console.error("Error creating location:", error);
    res.status(500).json({ error: "Failed to create location" });
  }
};

const getLocationsUpaginated = async (req, res) => {

  try {
    const locations = await Location.findAll({
      include: Warehouse,  // Include associated warehouses
    });

    const totalCount = await Location.count();

    res.status(200).json({
      data: locations,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).send({ error: 'Internal server error' });
  }
};

// Get Locations with pagination
const getLocations = async (req, res) => {
  const { limit, offset } = paginate(req);

  try {
    const locations = await Location.findAll({
      limit,
      offset,
      include: Warehouse,  // Include associated warehouses
    });

    const totalCount = await Location.count();

    res.status(200).json({
      data: locations,
      totalCount,
      limit,
      offset,
    });
  } catch (error) {
    console.error(error);
    return res.status(500).send({ error: 'Internal server error' });
  }
};

// Get Location by ID
const getLocationById = async (req, res) => {
  const { locationId } = req.params;

  try {
    const location = await Location.findByPk(locationId, {
      include: Warehouse,  // Include associated warehouses
    });

    if (!location) {
      return res.status(404).json({ message: "Location not found" });
    }

    res.json(location);
  } catch (error) {
    console.error("Error fetching location by ID:", error);
    res.status(500).json({ message: "Failed to fetch location" });
  }
};

// Delete Location
const deleteLocation = async (req, res) => {
  const { locationId } = req.params;
  try {
    const location = await Location.findByPk(locationId);

    if (!location) {
      return res.status(404).json({ message: "Location not found" });
    }

    await location.destroy();
    res.json({ message: "Location deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete location" });
  }
};

// Haversine formula to calculate distance in kilometers
const haversineDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Radius of the Earth in kilometers
  const φ1 = lat1 * (Math.PI / 180); // Convert latitude to radians
  const φ2 = lat2 * (Math.PI / 180); // Convert latitude to radians
  const Δφ = (lat2 - lat1) * (Math.PI / 180); // Difference in latitude
  const Δλ = (lon2 - lon1) * (Math.PI / 180); // Difference in longitude

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) *
    Math.sin(Δλ / 2) * Math.sin(Δλ / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c; // Distance in kilometers

  return distance;
};

// Calculate distance from user to a specific location
const calculateDistanceFromUser = async (req, res) => {
  const { userLatitude, userLongitude } = req.body;
  const { locationId } = req.params;

  if (!userLatitude || !userLongitude || !locationId) {
    return res.status(400).json({ message: 'Missing required parameters' });
  }

  try {
    const location = await Location.findByPk(locationId);

    if (!location) {
      return res.status(404).json({ message: 'Location not found' });
    }

    const distance = haversineDistance(
      userLatitude,
      userLongitude,
      location.latitude,
      location.longitude
    );

    return res.status(200).json({ distanceInKm: distance });

  } catch (error) {
    console.error('Error calculating distance:', error);
    return res.status(500).json({ message: 'Error calculating distance' });
  }
};

// Calculate distance from user to all locations
const calculateDistanceFromUserToAllLocations = async (req, res) => {
  const { userLatitude, userLongitude } = req.body;

  if (!userLatitude || !userLongitude) {
    return res.status(400).json({ message: 'Missing required parameters' });
  }

  try {
    const locations = await Location.findAll();

    if (!locations || locations.length === 0) {
      return res.status(404).json({ message: 'No locations found' });
    }

    const distances = locations.map(location => {
      const distance = haversineDistance(
        userLatitude,
        userLongitude,
        location.latitude,
        location.longitude
      );

      return {
        locationId: location.id,
        name: location.name,
        latitude: location.latitude,
        longitude: location.longitude,
        distanceInKm: distance,
      };
    });

    return res.status(200).json({ distances });

  } catch (error) {
    console.error('Error calculating distances:', error);
    return res.status(500).json({ message: 'Error calculating distances' });
  }
};

// Update Location
const updateLocation = async (req, res) => {
  const { locationId } = req.params;
  const { latitude, longitude, name, description, warehouseId } = req.body;

  try {
    const existingLocation = await Location.findByPk(locationId);

    if (!existingLocation) {
      return res.status(404).json({ message: 'Location not found' });
    }

    const updatedLocation = await existingLocation.update({
      latitude,
      longitude,
      name,
      description,
    });

    // Reconnect the warehouse association
    const warehouse = await Warehouse.findByPk(warehouseId);
    if (warehouse) {
      await updatedLocation.setWarehouses([warehouse]);
    }

    res.json(updatedLocation);
  } catch (error) {
    console.error('Error updating location:', error);
    res.status(500).json({ message: 'Failed to update location' });
  }
};

module.exports = { 
  createLocation, 
  getLocations, 
  getLocationById, 
  getLocationsUpaginated,
  calculateDistanceFromUser, 
  calculateDistanceFromUserToAllLocations, 
  deleteLocation, 
  updateLocation 
};
