require('dotenv').config();
const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const api = require('./routes/apiRoutes');
const customerRoutes = require('./routes/customerRoutes');
const { sequelize } = require('./models');
const runSeeders = require('./seeders/index');
const { fetchDataFromOdoo } = require('./helpers/stockQuantities');

// Initialize Express app
const app = express();

// Middleware Setup
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS Configuration
const corsOptions = {
  origin: process.env.ALLOWED_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};
app.use(cors(corsOptions));

// File Upload Configuration
const uploadsDir = './files';
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
});

// Static Files
app.use('/files', express.static(path.join(__dirname, 'files')));

// Routes
app.use('/api', api);
app.use('/api/customer', customerRoutes);

// Health Check Endpoint
app.get('/health', (req, res) => {
  res.status(200).json({ 
    status: 'healthy',
    timestamp: new Date().toISOString()
  });
});

// Root Endpoint
app.get('/', (req, res) => {
  res.send('Pharmacy Management System API');
});

// Database Initialization and Server Startup
async function initializeApp() {
  try {
    // Test database connection
    // await sequelize.authenticate();
    // console.log('Database connection established successfully.');

    // // Sync models with database
    // await sequelize.sync({ alter: true });
    // console.log('Database synchronized.');

    // // Run seeders if needed
    // await runSeeders(sequelize.getQueryInterface(), sequelize.Sequelize);
    // console.log('Database seeded successfully!');

    // Initialize Odoo sync
    fetchDataFromOdoo(); // Initial run
    console.log('Odoo synchronization started.');

    // Start server
    const PORT = 3002;
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('Application initialization failed:', error);
    process.exit(1);
  }
}

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ 
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Initialize the application
initializeApp();