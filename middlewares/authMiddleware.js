const jwt = require('jsonwebtoken');
require('dotenv').config();

const authenticate = (req, res, next) => {
  console.log('Incoming Request:', req.method, req.url);  // Log the request method and URL
  console.log('Headers:', req.headers);
  const token = req.headers['authorization']?.replace('Bearer ', '');

  if (!token) {
    return res.status(401).json({ message: 'No token, authorization denied' });
  }

  let decoded;

  try {
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET); 
      req.userId = decoded.id;
      req.user = decoded;
      return next();
    } catch (err) {
      console.log('Login token verification failed. Trying registration token...');
    }

    // If login token verification fails, try the registration token
    decoded = jwt.verify(token, process.env.JWT_REGISTRATION_SECRET); 
    req.userId = decoded.userId; 
    req.user = decoded;
    return next();
  } catch (err) {
    console.log('Error verifying token:', err.message);
    return res.status(401).json({ message: 'Invalid token' });
  }
};

module.exports = authenticate;

