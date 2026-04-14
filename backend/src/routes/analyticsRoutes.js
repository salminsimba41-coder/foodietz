const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const { verifyToken, isRestaurantAdmin } = require('../middleware/auth');

router.use(verifyToken);
router.use(isRestaurantAdmin);

router.get('/dashboard', analyticsController.getDashboardStats);
router.get('/sales', analyticsController.getSalesReport);

module.exports = router;