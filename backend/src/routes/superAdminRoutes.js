const express = require('express');
const router = express.Router();
const superAdminController = require('../controllers/superAdminController');
const { verifyToken, isSuperAdmin } = require('../middleware/auth');

// All routes require Super Admin authentication
router.use(verifyToken);
router.use(isSuperAdmin);

// Platform stats
router.get('/stats', superAdminController.getPlatformStats);

// Dashboard analytics
router.get('/analytics', superAdminController.getDashboardAnalytics);

// Restaurant search and filter
router.get('/restaurants/search', superAdminController.searchRestaurants);

// Restaurant management
router.get('/restaurants', superAdminController.getAllRestaurants);
router.get('/restaurants/:id', superAdminController.getRestaurantById);
router.post('/restaurants', superAdminController.createRestaurant);
router.put('/restaurants/:id', superAdminController.updateRestaurant);
router.put('/restaurants/:id/suspend', superAdminController.suspendRestaurant);
router.put('/restaurants/:id/reactivate', superAdminController.reactivateRestaurant);
router.put('/restaurants/:id/plan', superAdminController.updatePlan);
router.delete('/restaurants/:id', superAdminController.deleteRestaurant);

module.exports = router;