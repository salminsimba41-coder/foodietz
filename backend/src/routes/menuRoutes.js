const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menuController');
const { verifyToken, isRestaurantAdmin } = require('../middleware/auth');

// Admin routes (require authentication)
router.post('/', verifyToken, isRestaurantAdmin, menuController.createMenuItem);
router.put('/:id', verifyToken, isRestaurantAdmin, menuController.updateMenuItem);
router.put('/:id/toggle', verifyToken, isRestaurantAdmin, menuController.toggleAvailability);
router.put('/:id/stock', verifyToken, isRestaurantAdmin, menuController.updateStock);
router.delete('/:id', verifyToken, isRestaurantAdmin, menuController.deleteMenuItem);
router.get('/restaurant/:restaurantId', verifyToken, menuController.getMenuItems);

module.exports = router;