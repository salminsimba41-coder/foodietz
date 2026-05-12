const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

// Connect to database
require('./config/database');

// Import routes
const authRoutes = require('./routes/authRoutes');
const superAdminRoutes = require('./routes/superAdminRoutes');
const menuRoutes = require('./routes/menuRoutes');
const tableRoutes = require('./routes/tableRoutes');
const staffRoutes = require('./routes/staffRoutes');
const orderRoutes = require('./routes/orderRoutes');
const customerRoutes = require('./routes/customerRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const aiRoutes = require('./routes/aiRoutes');
const chatbotRoutes = require('./routes/chatbotRoutes');
const paymentRoutes = require('./routes/paymentRoutes');

// Create Express app
const app = express();

// Create HTTP server
const server = http.createServer(app);

// Create Socket.io instance
const io = socketIo(server, {
  cors: {
    origin: [
      'https://foodietz.vercel.app',
      'http://localhost:3000'
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
  }
});

// Middleware
app.use(cors({
  origin: [
    'https://foodietz.vercel.app',
    'http://localhost:3000'
  ],
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Make io accessible in routes
app.set('io', io);

// Socket.io connection handler
io.on('connection', function(socket) {
  console.log('New client connected:', socket.id);

  socket.on('join_restaurant', function(restaurantId) {
    socket.join('restaurant_' + restaurantId);
    console.log('Client joined restaurant room: ' + restaurantId);
  });

  socket.on('join_kitchen', function(restaurantId) {
    socket.join('kitchen_' + restaurantId);
    console.log('Client joined kitchen room: ' + restaurantId);
  });

  socket.on('join_order', function(orderId) {
    socket.join('order_' + orderId);
    console.log('Client joined order room: ' + orderId);
  });

  socket.on('disconnect', function() {
    console.log('Client disconnected:', socket.id);
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/super-admin', superAdminRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/tables', tableRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/customer', customerRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/chatbot', chatbotRoutes);
app.use('/api/payment', paymentRoutes);

// Test route
app.get('/', function(req, res) {
  res.json({
    success: true,
    message: 'Welcome to Foodie TZ API!',
    version: '1.0.0',
    status: 'Server is running perfectly!',
    endpoints: {
      auth: '/api/auth',
      superAdmin: '/api/super-admin',
      menu: '/api/menu',
      tables: '/api/tables',
      staff: '/api/staff',
      orders: '/api/orders',
      customer: '/api/customer',
      feedback: '/api/feedback',
      analytics: '/api/analytics',
      upload: '/api/upload',
      ai: '/api/ai',
      chatbot: '/api/chatbot'
    }
  });
});

// Health check
app.get('/health', function(req, res) {
  res.json({
    success: true,
    message: 'Foodie TZ server is healthy!',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

// Handle 404
app.use(function(req, res) {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Error handler
app.use(function(err, req, res, next) {
  console.error('Error:', err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error'
  });
});

// Start server
var PORT = process.env.PORT || 5000;
server.listen(PORT, function() {
  console.log('========================================');
  console.log('Foodie TZ Server Started!');
  console.log('Server running on port ' + PORT);
  console.log('Environment: ' + process.env.NODE_ENV);
  console.log('Socket.io ready for real time!');
  console.log('');
  console.log('API Endpoints:');
  console.log('  Auth:       /api/auth');
  console.log('  Super Admin:/api/super-admin');
  console.log('  Menu:       /api/menu');
  console.log('  Tables:     /api/tables');
  console.log('  Staff:      /api/staff');
  console.log('  Orders:     /api/orders');
  console.log('  Customer:   /api/customer');
  console.log('  Feedback:   /api/feedback');
  console.log('  Analytics:  /api/analytics');
  console.log('  Upload:     /api/upload');
  console.log('========================================');
});