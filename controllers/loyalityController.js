const { LoyaltyTiers, Reward } = require('../models');

// Create Loyalty Tier (with reward association)
const createLoyaltyTier = async (req, res) => {
  const { tier_name, min_points, reward_id } = req.body;

  try {
    const newLoyaltyTier = await LoyaltyTiers.create({
      tier_name,
      min_points,
      reward_id, // Foreign key to reward
    });

    return res.status(201).json(newLoyaltyTier);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Get All Loyalty Tiers with their associated rewards
const getLoyaltyTiers = async (req, res) => {
  try {
    const loyaltyTiers = await LoyaltyTiers.findAll({
      include: {
        model: Reward, // Include associated rewards
      },
    });

    return res.status(200).json(loyaltyTiers);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Get Reward for a specific Loyalty Tier
const getRewardForTier = async (req, res) => {
  const { tierId } = req.params;

  try {
    const loyaltyTier = await LoyaltyTiers.findOne({
      where: {
        id: tierId,
      },
      include: {
        model: Reward, // Include the associated reward
      },
    });

    if (!loyaltyTier) {
      return res.status(404).json({ error: 'Loyalty tier not found.' });
    }

    return res.status(200).json(loyaltyTier.Reward); // Access associated reward
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Create Reward
const createReward = async (req, res) => {
  const { reward_name, description } = req.body;

  try {
    const newReward = await Reward.create({
      reward_name,
      description,
    });

    return res.status(201).json(newReward);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

// Get All Rewards
const getRewards = async (req, res) => {
  try {
    const rewards = await Reward.findAll();

    return res.status(200).json(rewards);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ error: 'Internal server error' });
  }
};

module.exports = { 
  createLoyaltyTier, 
  getLoyaltyTiers, 
  createReward, 
  getRewards, 
  getRewardForTier 
};
