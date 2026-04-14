const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { verifyToken, isRestaurantStaff, isRestaurantAdmin } = require('../middleware/auth');

// Customer routes (no auth needed)
router.post('/place', orderController.placeOrder);
router.get('/track/:id', orderController.trackOrder);

// Kitchen routes (chef or admin)
router.get('/kitchen', verifyToken, isRestaurantStaff, orderController.getKitchenOrders);
router.put('/:id/status', verifyToken, isRestaurantStaff, orderController.updateOrderStatus);

// Admin routes
router.get('/restaurant', verifyToken, isRestaurantAdmin, orderController.getRestaurantOrders);

module.exports = router;