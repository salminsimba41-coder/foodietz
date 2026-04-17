const express = require('express');
const router = express.Router();
const chatbotController = require('../controllers/chatbotController');
const { verifyToken, isRestaurantAdmin } = require('../middleware/auth');

// Public routes - customers can chat
router.post('/chat', chatbotController.chatWithAI);
router.get('/history/:sessionId', chatbotController.getChatHistory);

// Protected routes - only restaurant admins
router.get('/sessions/:restaurantId', verifyToken, isRestaurantAdmin, chatbotController.getActiveSessions);
router.put('/sessions/:sessionId/end', verifyToken, isRestaurantAdmin, chatbotController.endSession);

module.exports = router;
