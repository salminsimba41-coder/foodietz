const jwt = require('jsonwebtoken');
const prisma = require('../config/database');

// Verify JWT Token
const verifyToken = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Access denied. No token provided.'
      });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token.'
    });
  }
};

// Check if user is Super Admin
const isSuperAdmin = (req, res, next) => {
  if (req.user.role !== 'SUPER_ADMIN') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Super Admin only.'
    });
  }
  next();
};

// Check if user is Restaurant Admin
const isRestaurantAdmin = (req, res, next) => {
  if (req.user.role !== 'RESTAURANT_ADMIN') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Restaurant Admin only.'
    });
  }
  next();
};

// Check if user is Chef
const isChef = (req, res, next) => {
  if (req.user.role !== 'CHEF') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Chef only.'
    });
  }
  next();
};

// Check if user is Restaurant Admin OR Chef (both can access kitchen)
const isRestaurantStaff = (req, res, next) => {
  if (req.user.role !== 'RESTAURANT_ADMIN' && req.user.role !== 'CHEF') {
    return res.status(403).json({
      success: false,
      message: 'Access denied. Restaurant staff only.'
    });
  }
  next();
};

module.exports = {
  verifyToken,
  isSuperAdmin,
  isRestaurantAdmin,
  isChef,
  isRestaurantStaff
};