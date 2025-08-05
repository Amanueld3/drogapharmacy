const express = require('express');
const authenticate = require('../middlewares/authMiddleware');
const { register,verifyEmail,getAllCustomers, getCustomer } = require('../controllers/customerController');
const router = express.Router();

router.post('/register', register);
router.get('/verify',verifyEmail);

router.get('/all', authenticate, getAllCustomers);
router.get('/:userId', authenticate, getCustomer);

module.exports = router;