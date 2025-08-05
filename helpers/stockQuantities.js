const dotenv = require('dotenv');
dotenv.config(); // Load environment variables from .env file

const xmlrpc = require('xmlrpc');

// Create XML-RPC clients for the common and object endpoints
const common = xmlrpc.createClient({ url: `${process.env.ODOO_URL}/xmlrpc/2/common` });
const models = xmlrpc.createClient({ url: `${process.env.ODOO_URL}/xmlrpc/2/object` });

// Function to fetch and process the data
const fetchDataFromOdoo = () => {
  common.methodCall('authenticate', [process.env.ODOO_DB, process.env.ODOO_USERNAME, process.env.ODOO_PASSWORD, {}], function (error, uid) {
    if (error) {
      console.log('Error in authentication:', error);
      return;
    }

    // Define the domain and fields
    const domain = [
      ['x_warehouse_name', 'ilike', 'pharmacy'],
      ['x_warehouse_name', 'ilike', 'store'],
      ['x_warehouse_name', 'not ilike', 'Pharmacy main store'],
      ['x_warehouse_name', 'not ilike', 'dispensary'],
      ['quantity', '>', 0]
    ];
    const fields = ['x_product_name', 'x_location_name', 'quantity', 'x_expiration_date', 'selling_price', 'warehouse_id', 'product_categ_id'];

    models.methodCall('execute_kw', [
      process.env.ODOO_DB, uid, process.env.ODOO_PASSWORD,
      'stock.quant', 'search_read',
      [domain], { 'fields': fields }
    ], function (error, result) {
      if (error) {
        console.log('Error fetching stock.quant data:', error);
        return;
      }

      if (result && result.length > 0) {
        storeDataInDb(result);  // Call the function to store in DB
      } else {
        console.log('No data returned. Please check your domain filters or ensure the data exists.');
      }
    });
  });
};

const { Warehouse, ProductCategory, Product } = require('../models');
const { v4: uuidv4 } = require('uuid');

// Function to store the fetched data into the database
const storeDataInDb = async (result) => {
  try {
    for (const item of result) {
      const {
        x_product_name,
        x_location_name,
        selling_price,
        quantity,
        x_expiration_date,
        warehouse_id,
        product_categ_id,
        id: odooId
      } = item;

      // Extract the odooId from the warehouse_id array (first element)
      const warehouseOdooId = warehouse_id && warehouse_id[0];  // This will give you the integer odooId
      const warehouseName = warehouse_id && warehouse_id[1];    // This will give you the warehouse name
      let expirationDate = null;

      // Check if expiration date is valid
      if (x_expiration_date && !isNaN(Date.parse(x_expiration_date))) {
        expirationDate = new Date(x_expiration_date); // Convert valid date to Date object
      } else if (x_expiration_date) {
        expirationDate = null; // Set to null if the date is invalid
      }

      // Skip if essential data is missing
      if (!warehouse_id || !product_categ_id) {
        continue;
      }

      // Upsert or create Warehouse if it doesn't exist
      const [warehouse] = await Warehouse.findOrCreate({
        where: { odooId: warehouseOdooId }, // Find by odooId
        defaults: {
          odooId: warehouseOdooId,
          name: warehouseName,
          customName: warehouseName
        },
      });

      // Upsert or create ProductCategory if it doesn't exist
      const categoryOdooId = product_categ_id[0]; 
      const categoryName = product_categ_id[1]; 

      const [category] = await ProductCategory.findOrCreate({
        where: { odooId: categoryOdooId }, // Find by odooId
        defaults: {
          odooId: categoryOdooId,
          name: categoryName
        },
      });

      // Upsert or create Product if it doesn't exist
      const [product] = await Product.findOrCreate({
        where: { odooId: odooId }, // Find by odooId
        defaults: {
          odooId: odooId,
          id: uuidv4(),  // UUID for the product
          name: x_product_name,
          price: selling_price,
          quantity: quantity,
          warehouseId: warehouse.id,
          expirationDate: expirationDate,
          priority: false,
        },
      });

      // Update product if it exists
      await product.update({
        name: x_product_name,
        price: selling_price,
        quantity: quantity,
        warehouseId: warehouse.id,
        expirationDate: expirationDate,
      });
      console.log(`Product ${x_product_name} successfully upserted.`)
    }
  } catch (error) {
    console.error('Error storing data in DB:', error);
    throw error;
  }
};

fetchDataFromOdoo();

module.exports = { fetchDataFromOdoo };