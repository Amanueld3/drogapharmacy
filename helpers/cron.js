const cron = require('node-cron');
const { storeProducts } = require('../../helpers/stockQuantities'); 

cron.schedule('*/1 * * * *', () => {
  console.log('Running storeDataInDb job every hour...');
  storeProducts();
});