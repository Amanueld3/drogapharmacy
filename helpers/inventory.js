// const { URL } = require('url');
// const authenticate = require('../helpers/odooUtils');
// const { v4: uuidv4 } = require('uuid');
// const xmlrpc = require('xmlrpc');
// const { Product, ProductCategory, Warehouse } = require('../models');  // Assuming Sequelize models are set up correctly

// // Setup XMLRPC client for Odoo
// const url = process.env.ODOO_URL;
// const db = process.env.ODOO_DB;
// const username = process.env.ODOO_USERNAME;
// const password = process.env.ODOO_PASSWORD;

// const objectClient = xmlrpc.createClient({
//   host: new URL(url).hostname,
//   port: new URL(url).port,
//   path: '/xmlrpc/2/object',
// });

// // Function to fetch all products from Odoo
// const fetchAllProductsFromOdoo = async () => {
//   try {
//     const userId = await authenticate.authenticate(db, username, password);
//     console.log(`Authenticated userId: ${userId}`);

//     const params = [
//       db,
//       userId,
//       password,
//       'product.product',
//       'search_read',
//       [[['x_default_warehouse_name', 'ilike', 'Pharmacy'], ['x_default_warehouse_name', 'not ilike', 'Pharmacy main store']]],
//       { fields: ['id', 'name', 'default_code', 'list_price', 'qty_available','image_1920', 'categ_id', 'x_default_warehouse_name', 'warehouse_id'] },
//     ];
//     console.log('Calling Odoo with params:', params);

//     const products = await new Promise((resolve, reject) => {
//       objectClient.methodCall('execute_kw', params, (error, result) => {
//         if (error) {
//           console.error('Error fetching all products from Odoo:', error);
//           reject(`Error fetching products from Odoo: ${JSON.stringify(error)}`);
//         } else {
//           // Process products (decode image if necessary)
//           result.forEach(product => {
//             if (product.image_1920) {
//               product.image_1920 = `data:image/png;base64,${product.image_1920}`;
//             }
//           });
//           resolve(result);
//         }
//       });
//     });

//     return products;
//   } catch (error) {
//     console.error('Error in fetching products from Odoo:', error);
//     throw error;
//   }
// };

// // Function to add products to the database
// // const addProductsToDb = async (products) => {
// //   try {
// //     for (const product of products) {
// //       const { id: odooId, name, list_price, image_1920, categ_id, x_default_warehouse_name, warehouse_id } = product;

// //       if (x_default_warehouse_name && x_default_warehouse_name.includes('Pharmacy')) {
// //         const productCategoryId = categ_id && Array.isArray(categ_id) ? categ_id[0] : null;
// //         const productCategoryName = categ_id && Array.isArray(categ_id) ? categ_id[1] : null;

// //         console.log(`Processing product: ${name}`);

// //         // Upsert the category if it exists
// //         const [category] = await ProductCategory.findOrCreate({
// //           where: { odooId: productCategoryId },
// //           defaults: { odooId: productCategoryId, name: productCategoryName },
// //         });

// //         // Upsert the warehouse if it exists
// //         const [warehouse] = await Warehouse.findOrCreate({
// //           where: { odooId: warehouse_id },
// //           defaults: { odooId: warehouse_id, name: x_default_warehouse_name, custom_name: x_default_warehouse_name },
// //         });

// //         // Ensure the image is passed as an array (even if empty)
// //         const images = image_1920 ? [image_1920] : [];
// //         console.log('Product name:', product.name);

// //         // Upsert the product
// //         await Product.upsert({
// //           where: { odooId: odooId },
// //           update: {
// //             name: product.name,
// //             price: product.list_price,
// //             images: images,
// //             categoryId: category ? category.id : null,
// //             warehouseId: warehouse ? warehouse.id : null,
// //           },
// //           create: {
// //             odooId: odooId,
// //             name: product.name,
// //             price: product.list_price,
// //             images: images,
// //             categoryId: category ? category.id : null,
// //             warehouseId: warehouse ? warehouse.id : null,
// //           },
// //         });
// //       } else {

// //         console.log(`Skipping product (not in Pharmacy warehouse): ${product.name}`);
// //       }
// //     }

// //     console.log('Products successfully added/updated in the database');
// //   } catch (error) {
// //     console.error('Error in adding products to the database:', error);
// //     throw error;
// //   }
// // };

// const addProductsToDb = async (products) => {
//   try {
//     for (const product of products) {
//       const {
//         id: odooId,
//         name,
//         list_price,
//         qty_available,
//         image_1920,
//         categ_id,
//         x_default_warehouse_name,
//         warehouse_id,
//       } = product;

//       // Check if name exists. If not, you can provide a fallback or skip it.
//       if (!name) {
//         console.log(`Skipping product with missing name: ${odooId}`);
//         continue;  // Skip the product if no name is provided
//       }

//       console.log(`Processing product: ${name}`);

//       // Upsert the category if it exists
//       const [category] = await ProductCategory.findOrCreate({
//         where: { odooId: categ_id },
//         defaults: { odooId: categ_id, name: categ_id },  // Default if no category name is available
//       });

//       // Upsert the warehouse if it exists
//       const [warehouse] = await Warehouse.findOrCreate({
//         where: { odooId: warehouse_id },
//         defaults: { odooId: warehouse_id, name: x_default_warehouse_name },
//       });

//       // Ensure the image is passed as an array (even if empty)
//       const images = image_1920 ? [image_1920] : [];

//       // Upsert the product
//       await Product.upsert({
//         odooId,  // This is the unique identifier to match existing records
//         name: name,  // Make sure this is included as it’s required in your database schema
//         quantity: qty_available || 0,  // Default to 0 if not available
//         price: list_price,
//         images: images,
//         categoryId: category ? category.id : null,
//         warehouseId: warehouse ? warehouse.id : null,
//         isSellable: true, 
//       });

//       console.log(`Product ${name} successfully upserted.`);
//     }

//     console.log('All products processed successfully.');
//   } catch (error) {
//     console.error('Error in adding products to the database:', error);
//     throw error;
//   }
// };

// // Function to store products in the database
// const storeProducts = async () => {
//   try {
//     const products = await fetchAllProductsFromOdoo();
//     await addProductsToDb(products);
//     console.log('Products successfully added/updated in the database');
//   } catch (error) {
//     console.error('Error storing products:', error);
//     console.error('Failed to store products:', error.message);
//   }
// };

// // Set up cron job to run every 5 minutes
// const cron = require('node-cron');

// cron.schedule('*/10 * * * *', () => {
//   console.log('Running storeProducts job every 15 minutes...');
//   storeProducts();
// });


// module.exports = { storeProducts, addProductsToDb, fetchAllProductsFromOdoo };
