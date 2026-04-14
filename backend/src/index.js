const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment variables
dotenv.config();

// Create Express app
const app = express();

// Create HTTP server
const server = http.createServer(app);

// Create Socket.io instance
const io = socketIo(server, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
  }
});

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Make io accessible in routes
app.set('io', io);

// Socket.io connection handler
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  socket.on('join_restaurant', (restaurantId) => {
    socket.join('restaurant_' + restaurantId);
    console.log('Client joined restaurant room: ' + restaurantId);
  });

  socket.on('join_kitchen', (restaurantId) => {
    socket.join('kitchen_' + restaurantId);
    console.log('Client joined kitchen room: ' + restaurantId);
  });

  socket.on('join_order', (orderId) => {
    socket.join('order_' + orderId);
    console.log('Client joined order room: ' + orderId);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Test route to confirm server is running
app.get('/', function(req, res) {
  res.json({
    success: true,
    message: 'Welcome to Foodie TZ API!',
    version: '1.0.0',
    status: 'Server is running perfectly!'
  });
});

// Health check route
app.get('/health', function(req, res) {
  res.json({
    success: true,
    message: 'Foodie TZ server is healthy!',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV
  });
});

// Handle routes that do not exist
app.use(function(req, res, next) {
  res.status(404).json({
    success: false,
    message: 'Route not found'
  });
});

// Global error handler
app.use(function(err, req, res, next) {
  console.error('Error:', err.message);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal server error'
  });
});

// Start the server
var PORT = process.env.PORT || 5000;
server.listen(PORT, function() {
  console.log('========================================');
  console.log('Foodie TZ Server Started!');
  console.log('Server running on port ' + PORT);
  console.log('Environment: ' + process.env.NODE_ENV);
  console.log('Socket.io ready for real time!');
  console.log('========================================');
});