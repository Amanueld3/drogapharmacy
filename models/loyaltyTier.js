module.exports = (sequelize, DataTypes) => {
    const LoyaltyTiers = sequelize.define('LoyaltyTiers', {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      tier_name: DataTypes.STRING,
      min_points: DataTypes.INTEGER,
      reward_id: DataTypes.STRING,
    });
  
    LoyaltyTiers.associate = (models) => {
      LoyaltyTiers.belongsTo(models.Reward, { foreignKey: 'reward_id' });
    };
  
    return LoyaltyTiers;
  };
  