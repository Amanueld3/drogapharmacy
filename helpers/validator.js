const { check, validationResult } = require('express-validator');


exports.registerValidator = [
  check('email', 'Please include a valid email address').isEmail().normalizeEmail({
    gmail_remove_dots: true
  }),
  check('password', 'Password is required').notEmpty().isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        msg: 'Validation errors',
        errors: errors.array()
      });
    }
    next();
  }
];
exports.customerRegisterValidator = [
  check('email', 'Please include a valid email address').isEmail().normalizeEmail({
    gmail_remove_dots: true
  }),

  check('password', 'Password is required').notEmpty().isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        msg: 'Validation errors',
        errors: errors.array()
      });
    }
    next();
  }
];

// Validator for creating a Reward
const createRewardValidator = [
  check('reward_name', 'Reward name is required and must be a string.')
    .isString()
    .notEmpty(),
  check('description', 'Description is required and must be a string.')
    .isString()
    .notEmpty(),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        msg: 'Validation errors',
        errors: errors.array(),
      });
    }
    next();
  },
];

// Validator for creating a Loyalty Tier
const createLoyaltyTierValidator = [
  check('tier_name', 'Loyalty tier name is required and must be a string.')
    .isString()
    .notEmpty(),
  check('min_points', 'Min points must be a non-negative integer.')
    .isInt({ min: 0 }),
  check('reward_id', 'Reward ID must be a valid integer.')
    .isInt(),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        msg: 'Validation errors',
        errors: errors.array(),
      });
    }
    next();
  },
];

// In helpers/contactValidator.js
const Joi = require('joi');

// Define the schema for creating or updating a contact
const contactSchema = Joi.object({
  name: Joi.string().min(3).max(255).required().messages({
    'string.base': 'Name should be a string',
    'string.min': 'Name should be at least 3 characters long',
    'string.max': 'Name should not exceed 255 characters',
    'any.required': 'Name is required',
  }),
  phone: Joi.string().pattern(/^[0-9]{10,15}$/).required().messages({
    'string.base': 'Phone number should be a string',
    'string.pattern.base': 'Phone number should be between 10 and 15 digits',
    'any.required': 'Phone number is required',
  }),
  email: Joi.string().email().required().messages({
    'string.base': 'Email should be a string',
    'string.email': 'Invalid email format',
    'any.required': 'Email is required',
  }),
  subject: Joi.string().required(),
  message: Joi.string().min(5).max(1000).required().messages({
    'string.base': 'Message should be a string',
    'string.min': 'Message should be at least 5 characters long',
    'string.max': 'Message should not exceed 1000 characters',
    'any.required': 'Message is required',
  }),
  subscribe: Joi.boolean().required().messages({
    'boolean.base': 'Subscribe should be a boolean value',
    'any.required': 'Subscription status is required',
  })
}).unknown(true);

const customerSchema = Joi.object({

  password: Joi.string()
    .min(6)
    .max(255)
    .required()
    .messages({
      'string.base': 'Password should be a string',
      'string.min': 'Password should be at least 6 characters long',
      'string.max': 'Password should not exceed 255 characters',
      'any.required': 'Password is required',
    }),

  fullName: Joi.string().min(3).max(255).messages({
    'string.base': 'Name should be a string',
    'string.min': 'Name should be at least 3 characters long',
    'string.max': 'Name should not exceed 255 characters',
    'any.required': 'Name is required',
  }),

  phoneNumber: Joi.string()
    .pattern(/^[0-9]{10,15}$/)  // Validating phone numbers between 10 to 15 digits
    .required()
    .messages({
      'string.base': 'Phone number should be a string',
      'string.pattern.base': 'Phone number should be between 10 and 15 digits',
      'any.required': 'Phone number is required',
    }),

  email: Joi.string()
    .email()
    .required()
    .messages({
      'string.base': 'Email should be a string',
      'string.email': 'Invalid email format',
      'any.required': 'Email is required',
    }),

  address: Joi.string()
    .optional()  // Address is optional, but you may add validation if necessary
    .messages({
      'string.base': 'Address should be a string',
    }),

  gender: Joi.string()
    .valid('male', 'female')  // Assuming gender options, modify as needed
    .optional()
    .messages({
      'string.base': 'Gender should be a string',
      'any.only': 'Gender should be one of "male" or "female"',
    }),

  loyaltyTierId: Joi.number()
    .integer()
    .optional()  // Loyalty tier is optional, can be added or defaulted
    .messages({
      'number.base': 'Loyalty Tier should be a number',
      'number.integer': 'Loyalty Tier should be an integer',
    }),

  verified: Joi.boolean()
    .default(false)  // Defaulting verification to false if not provided
    .messages({
      'boolean.base': 'Verified should be a boolean',
    }),

  loyaltyPoints: Joi.number()
    .integer()
    .default(0)  // Default loyalty points to 0
    .messages({
      'number.base': 'Loyalty Points should be a number',
      'number.integer': 'Loyalty Points should be an integer',
    }),

});

module.exports = { createRewardValidator, createLoyaltyTierValidator, contactSchema, customerSchema };
