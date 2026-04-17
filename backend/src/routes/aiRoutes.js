const express = require('express');
const router = express.Router();
const aiController = require('../controllers/aiController');
const { verifyToken, isRestaurantAdmin } = require('../middleware/auth');

// All AI routes require authentication
router.use(verifyToken);

// Generate menu item description
router.post('/generate-description', isRestaurantAdmin, aiController.generateDescription);

// Translate text to Swahili
router.post('/translate/swahili', isRestaurantAdmin, aiController.translateToSwahili);

// Bulk translate menu items
router.post('/translate/bulk', isRestaurantAdmin, aiController.bulkTranslateMenu);

// Get AI menu suggestions
router.post('/suggest-menu', isRestaurantAdmin, aiController.suggestMenuItems);

module.exports = router;
