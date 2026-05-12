const express = require('express');
const { createPayment, checkPaymentStatus, updateOrderPayment, handleWebhook } = require('../controllers/paymentController');

const router = express.Router();

// Create payment order
router.post('/create', createPayment);

// Check payment status
router.post('/status', checkPaymentStatus);

// Update payment status (for webhooks)
router.post('/update', updateOrderPayment);

// Sonicpesa webhook endpoint
router.post('/webhook', handleWebhook);

module.exports = router;
