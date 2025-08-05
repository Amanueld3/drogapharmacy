module.exports = (sequelize, DataTypes) => {
  const Location = sequelize.define('Location', {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4, // Automatically generate UUID for the 'id' field
      primaryKey: true, // Ensure it's the primary key
      allowNull: false,
    },
    name: {
      type: DataTypes.STRING,
      unique: true,
      allowNull: false,
    },
    latitude: DataTypes.FLOAT,
    longitude: DataTypes.FLOAT,
    description: DataTypes.STRING,
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,  // Set a default value for the timestamp
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: DataTypes.NOW,  // Set a default value for the timestamp
    },
  });

  Location.associate = (models) => {
    Location.hasMany(models.User, { foreignKey: 'locationId' });
    Location.hasMany(models.Warehouse, { foreignKey: 'locationId' });
  };

  return Location;
};
