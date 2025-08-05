const express = require('express');
const router = express.Router();
const reviewController = require('../controllers/reviewController');
const productController = require('../controllers/productController');
const orderControler = require('../controllers/orderControler')
const authController = require('../controllers/authController');
const categoryController = require('../controllers/categoryController');
const paymentController = require('../controllers/paymentController');
const loyalityController = require('../controllers/loyalityController');
const sectionController = require('../controllers/sectionController');
const locationController = require('../controllers/locationController');
const contactController = require('../controllers/contactController');
const blogController = require('../controllers/blogController');
const blogPostController = require('../controllers/blogPostController');
const bannerController = require('../controllers/bannerController');

// const fetchDataFromOdoo = require('../helpers/stockQuantities');

const { getUsers, getUserById, registerUser, deleteUser, updateUser, getUserData, getBranchManagers,updateBranchManager } = require('../controllers/userController');
const authenticate = require('../middlewares/authMiddleware');
const authenticateOptional = require('../middlewares/authOptional');
const authorizeRole = require('../middlewares/authRole');
const { getWarehouseById,getWarehouses } = require('../controllers/warehouseController');
const qrController = require('../controllers/qrController');
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './files');
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });


// Login route
router.post('/login', authController.login);
router.post('/change-password', authenticate, authController.changePassword);

// router.get('fetch', fetchDataFromOdoo);
//user routes
router.get('/users', authenticate, authorizeRole('BRANCH_MANAGER', 'ADMIN', 'SUPER_ADMIN'), getUsers);
router.get('/branch-managers', authenticate, authorizeRole('BRANCH_MANAGER', 'ADMIN', 'SUPER_ADMIN'), getBranchManagers);
router.put('/branch-manager/:managerId', authenticate, authorizeRole('BRANCH_MANAGER', 'ADMIN', 'SUPER_ADMIN'),upload.single('image'),  updateBranchManager);
router.get('/user', authenticate, authorizeRole('BRANCH_MANAGER', 'ADMIN', 'SUPER_ADMIN'), getUserData);
router.get('/user/:id', authenticate, authorizeRole('BRANCH_MANAGER', 'ADMIN', 'SUPER_ADMIN'), getUserById);
router.post('/user-register', upload.single('image'), registerUser);
router.put('/user/:id', upload.single('image'), authenticate, authorizeRole('BRANCH_MANAGER', 'ADMIN', 'SUPER_ADMIN'), updateUser);
router.delete('/delete/:id', authenticate, authorizeRole('BRANCH_MANAGER', 'ADMIN', 'SUPER_ADMIN'), deleteUser);


//product routes
router.get('/products-from-db/:productId', productController.getProductFromDB)
router.get('/products-from-db/', authenticateOptional,productController.getProductsFromDB)
router.get('/related-products/:categoryId', productController.getShuffledProductsByCategoryDB)
router.get('/top-products', productController.getTopProducts);
router.get('/products-by-location', productController.getProductsByLocation);
router.post('/top-products', productController.setTopProducts);
router.delete('/top-products/:topProductId', productController.removeTopProduct);
router.put('/product/:productId', upload.array('image'), productController.editProduct)

// Banners
router.post('/banner', upload.array('image'), bannerController.createBanner);
router.get('/banner', bannerController.getBanner);


//warehouses
router.get('/warehouses', getWarehouses);
router.get('/warehouses/:warehouseId', getWarehouseById);

//store products from odoo
// router.get('/store-products', productController.storeProducts);

//category routes
router.get('/category/:categoryId', productController.getProductsByCategoryDB);
router.get('/category/shuffle-products/:categoryId', productController.getShuffledProductsByCategoryDB);
router.get('/categories', categoryController.getCategoriesDB);
router.get('/active/categories', categoryController.getActiveCategories);
router.put('/update-categories/:categoryId', upload.single('image'), categoryController.editCategory);
router.get('/single-category/:categoryId', categoryController.getCategoryById);

// section routes
router.post('/sections', upload.single('image'), sectionController.createSection);
router.get('/sections', sectionController.getSections);
router.get('/sections/:sectionId', sectionController.getSectionById);
router.put('/sections/:sectionId', sectionController.updateSection);
router.delete('/sections/:sectionId', sectionController.deleteSection);
router.get('/active/section', sectionController.getActiveSection);

//location routes
router.post('/location', locationController.createLocation);
router.put('/location/:locationId', authenticate, authorizeRole('BRANCH_MANAGER', 'ADMIN', 'SUPER_ADMIN'),  locationController.updateLocation);
router.delete('/location/delete/:locationId', locationController.deleteLocation);
router.get('/locations', locationController.getLocations)
router.post('/relative-location-all', locationController.calculateDistanceFromUserToAllLocations);
router.get('/location/:locationId', locationController.getLocationById);
router.post('/relative-location/:locationId', locationController.calculateDistanceFromUser);
router.get('/locations-all', locationController.getLocationsUpaginated)

//order routes
router.post('/order', authenticate, orderControler.createOrder);
router.put('/order/update/:orderId', orderControler.updateOrder)
router.put('/order/cancel/:orderId', orderControler.cancelOrder)
router.get('/orders', authenticate, orderControler.getOrdersByUser);
router.get('/orders/all', authenticate, authorizeRole('BRANCH_MANAGER', 'ADMIN', 'SUPER_ADMIN'), orderControler.getOrders);
router.get('/orders/location', authenticate, authorizeRole('BRANCH_MANAGER', 'SUPER_ADMIN', 'ADMIN'), orderControler.getOrdersByLocation);
router.put('/order/status/:orderId', authenticate, authorizeRole('BRANCH_MANAGER', 'SUPER_ADMIN', 'ADMIN'), orderControler.updateOrderStatus);

//review routes
router.get('/reviews', reviewController.index);
router.post('/reviews', authenticate, reviewController.store);
router.get('/reviews/product/:productId', reviewController.getReviewByProductId);
router.get('/reviews/:id', authenticate, reviewController.show);
router.put('/reviews/:id', authenticate, reviewController.update);
router.delete('reviews/:id', authenticate, reviewController.destroy);

// //payment routes
router.post('/payment', paymentController.payment);
router.post('/payment-method', paymentController.createPaymentMethod);
router.get('/get-payment-methods', paymentController.getPaymentMethods);
router.delete('/delete-payment-method', paymentController.deletePaymentMethod);


// //loyalitytier routes
router.post('/add-loyality-tier', loyalityController.createLoyaltyTier);
router.get('/loyality-tier', loyalityController.getLoyaltyTiers);

//reward routes
router.post('/add-reward', loyalityController.createReward);
router.get('/reward', loyalityController.getRewards);
router.get('/reward-for-tier/:id', loyalityController.getRewardForTier);


//contact routes
router.post('/contacts', contactController.createContact);
router.get('/contacts', contactController.getContacts);
router.get('/contacts/:contactId', contactController.getContactById);
router.put('/contacts/:contactId', contactController.updateContact);
router.delete('/contacts/:contactId', contactController.deleteContact);

//blog category routes
router.post('/blog-category', blogController.createBlogCategory);
router.get('/blog-category', blogController.getBlogCategories);
router.get('/blog-category/:blogcategoryId', authenticate, authorizeRole('BRANCH_MANAGER', 'ADMIN', 'SUPER_ADMIN'), blogController.getBlogCategoryById);
router.delete('/delete/blog-category/:blogcategoryId', authenticate, authorizeRole('BRANCH_MANAGER', 'ADMIN', 'SUPER_ADMIN'), blogController.deleteBlogCategory);

// Blog routes
router.post('/blogs', upload.array('images'), blogPostController.createBlog);
router.get('/blogs', blogPostController.getBlogs);
router.get('/blogs/:blogId', authenticate, authorizeRole('BRANCH_MANAGER', 'ADMIN', 'SUPER_ADMIN'), blogPostController.getBlogById);
router.put('/blogs/:blogId', authenticate, authorizeRole('BRANCH_MANAGER', 'ADMIN', 'SUPER_ADMIN'),upload.array('image'), blogPostController.editBlog);
router.delete('/blogs/:blogId', authenticate, authorizeRole('BRANCH_MANAGER', 'ADMIN', 'SUPER_ADMIN'), blogPostController.deleteBlog);


// Generate QR code
router.get('/generate-qr-code', qrController.generateQRCode);

module.exports = router;
