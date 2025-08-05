// paginate.js
const DEFAULT_LIMIT = 10;
const DEFAULT_PAGE = 1;

const calculateOffset = (page = 1, limit = DEFAULT_LIMIT) => {
  return (page - 1) * limit;
};

// Function to handle pagination
const paginate = (req) => {
  const limit = parseInt(req.query.limit) || DEFAULT_LIMIT; 
  const page = parseInt(req.query.page) || DEFAULT_PAGE;     
  const offset = calculateOffset(page, limit);              
  return { limit, page, offset }; 
};

module.exports = { paginate }; 
