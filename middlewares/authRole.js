// authRole.js

const authorizeRole = (...allowedRoles) => {
  return (req, res, next) => {
    // Check if req.user exists (it should be set by the authenticate middleware)
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication failed, user data missing' });
    }

    // Check if the user's role matches any of the allowed roles
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden, you are not authorized to access this resource' });
    }

    // If role matches, allow the request to proceed
    next();
  };
};

module.exports = authorizeRole;
