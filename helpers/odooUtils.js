const xmlrpc = require('xmlrpc');

// Odoo authentication function
const authenticate = (db, username, password) => {
  return new Promise((resolve, reject) => {
    const client = xmlrpc.createClient({
      host: new URL(process.env.ODOO_URL).hostname,
      port: new URL(process.env.ODOO_URL).port,
      path: '/xmlrpc/2/common',
    });

    client.methodCall('authenticate', [db, username, password, {}], (error, userId) => {
      if (error) {
        console.error('Authentication error:', error);  // Log authentication error
        reject(error);
      } else {
        console.log('Authenticated userId:', userId);  // Log the userId
        resolve(userId);  // Return userId upon successful authentication
      }
    });
  });
};

module.exports = { authenticate };
