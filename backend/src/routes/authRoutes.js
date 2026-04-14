const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Create initial super admin (run once only)
router.post('/setup', authController.createSuperAdmin);

// Login routes
router.post('/super-admin/login', authController.superAdminLogin);
router.post('/admin/login', authController.restaurantAdminLogin);
router.post('/chef/login', authController.chefLogin);

module.exports = router;