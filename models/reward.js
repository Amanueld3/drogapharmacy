module.exports = (sequelize, DataTypes) => {
    const Reward = sequelize.define('Reward', {
      id: {
        type: DataTypes.UUID,
        primaryKey: true,
        defaultValue: DataTypes.UUIDV4,
      },
      reward_name: DataTypes.STRING,
      description: DataTypes.STRING,
    });
  
    Reward.associate = (models) => {
      Reward.hasMany(models.LoyaltyTiers, { foreignKey: 'reward_id' });
    };
  
    return Reward;
  };
  