const express = require('express');
const router = express.Router();
const feedbackController = require('../controllers/feedbackController');
const { verifyToken, isRestaurantAdmin } = require('../middleware/auth');

// Customer route (no auth)
router.post('/', feedbackController.submitFeedback);

// Admin route
router.get('/restaurant', verifyToken, isRestaurantAdmin, feedbackController.getRestaurantFeedbacks);

module.exports = router;