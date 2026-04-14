const express = require('express');
const router = express.Router();
const customerController = require('../controllers/customerController');

// No auth needed - customers access via QR code
router.get('/menu/:restaurantId/:tableId', customerController.getRestaurantMenu);

module.exports = router;