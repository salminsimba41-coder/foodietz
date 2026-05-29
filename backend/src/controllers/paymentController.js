const prisma = require('../config/database');

// Payment controller for Sonicpesa integration
const createPayment = async (req, res) => {
  try {
    const { orderId, paymentMethod, amount, phone, email, customerName } = req.body;

    // Validate required fields
    if (!orderId || !amount || !phone) {
      return res.status(400).json({
        success: false,
        message: 'Order ID, amount, and phone are required'
      });
    }

    // Validate phone number format (Tanzania format)
    if (!phone.match(/^255\d{9}$/)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid phone number format. Use format: 255XXXXXXXXX'
      });
    }

    // Check if Sonicpesa API key is configured
    console.log('SONICPESA_API_KEY exists:', !!process.env.SONICPESA_API_KEY);
    console.log('SONICPESA_API_KEY value:', process.env.SONICPESA_API_KEY ? process.env.SONICPESA_API_KEY.substring(0, 10) + '...' : 'undefined');
    
    if (!process.env.SONICPESA_API_KEY) {
      return res.status(500).json({
        success: false,
        message: 'Payment service not configured. Please contact support.'
      });
    }

    // Get order details
    const order = await prisma.order.findUnique({
      where: { id: orderId }
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if order is already paid
    if (order.status === 'PAID') {
      return res.status(400).json({
        success: false,
        message: 'Order is already paid'
      });
    }

    // Validate that payment amount matches order total
    if (Math.abs(amount - order.totalAmount) > 0.01) {
      return res.status(400).json({
        success: false,
        message: `Payment amount (${amount}) does not match order total (${order.totalAmount})`
      });
    }

    // Create payment order with Sonicpesa
    const sonicpesaResponse = await fetch('https://api.sonicpesa.com/api/v1/payment/create_order', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-KEY': process.env.SONICPESA_API_KEY
      },
      body: JSON.stringify({
        buyer_email: email || 'customer@foodietz.com',
        buyer_name: customerName || 'FoodieTz Customer',
        buyer_phone: phone,
        amount: Math.round(amount), // Amount in TZS (not cents)
        currency: 'TZS'
      })
    });

    const paymentData = await sonicpesaResponse.json();

    console.log('Sonicpesa API response status:', sonicpesaResponse.status);
    console.log('Sonicpesa API response:', JSON.stringify(paymentData, null, 2));
    console.log('Request body sent:', JSON.stringify({
      buyer_email: email || 'customer@foodietz.com',
      buyer_name: customerName || 'FoodieTz Customer',
      buyer_phone: phone,
      amount: Math.round(amount),
      currency: 'TZS'
    }, null, 2));

    // Check if payment was initiated successfully (Sonicpesa sends USSD even if data is minimal)
    var isSuccess = paymentData.status === 'success' || paymentData.success === true || sonicpesaResponse.status === 200;
    
    if (isSuccess) {
      console.log('Payment initiated - USSD sent to customer');
      
      // Safely extract data with fallbacks
      var responseData = paymentData.data || paymentData || {};
      var transId = responseData.transid || responseData.transactionId || responseData.id || null;
      var reference = responseData.reference || responseData.ref || null;
      
      try {
        // Update order with payment details
        await prisma.order.update({
          where: { id: orderId },
          data: {
            paymentMethod: paymentMethod,
            transactionId: transId,
            paymentReference: reference,
            paidAmount: amount,
            status: 'PENDING',
            paymentCompletedAt: null
          }
        });
      } catch (updateError) {
        console.error('Order update warning:', updateError.message);
        // Don't fail - payment already went through
      }

      // Return success to frontend
      res.status(200).json({
        success: true,
        message: 'Payment initiated - check your phone for USSD',
        data: {
          orderId: orderId,
          reference: reference,
          amount: amount,
          phone: phone
        }
      });
    } else {
      console.error('Payment initiation failed:', paymentData);
      res.status(400).json({
        success: false,
        message: 'Payment initiation failed: ' + (paymentData.message || paymentData.error || JSON.stringify(paymentData)),
        error: paymentData
      });
    }
  } catch (error) {
    console.error('Payment creation error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

const checkPaymentStatus = async (req, res) => {
  try {
    const { orderId } = req.body;

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: 'Order ID is required'
      });
    }

    // Check payment status from Sonicpesa
    const sonicpesaResponse = await fetch('https://api.sonicpesa.com/api/v1/payment/order_status', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-KEY': process.env.SONICPESA_API_KEY
      },
      body: JSON.stringify({
        order_id: orderId
      })
    });

    const statusData = await sonicpesaResponse.json();

    if (statusData.status === 'success') {
      const paymentInfo = statusData.data;
      
      // Update order status based on payment
      let newStatus = 'PENDING';
      if (paymentInfo.payment_status === 'SUCCESS') {
        newStatus = 'PAID';
      }

      await prisma.order.update({
        where: { id: orderId },
        data: {
          status: newStatus,
          paymentCompletedAt: newStatus === 'PAID' ? new Date() : null
        }
      });

      res.status(200).json({
        success: true,
        message: 'Payment status retrieved successfully',
        data: {
          orderId: orderId,
          paymentStatus: newStatus,
          amount: paymentInfo.amount / 100, // Convert back to shillings
          currency: paymentInfo.currency,
          transactionId: paymentInfo.transid,
          reference: paymentInfo.reference,
          channel: paymentInfo.channel,
          msisdn: paymentInfo.msisdn,
          createdAt: paymentInfo.created_at,
          updatedAt: paymentInfo.updated_at
        }
      });
    } else {
      res.status(400).json({
        success: false,
        message: 'Failed to check payment status',
        error: statusData.message || 'Unknown error'
      });
    }
  } catch (error) {
    console.error('Payment status check error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

const updateOrderPayment = async (req, res) => {
  try {
    const { orderId, status, transactionId, reference, amount } = req.body;

    if (!orderId) {
      return res.status(400).json({
        success: false,
        message: 'Order ID is required'
      });
    }

    // Update order payment details (for webhook callbacks)
    await prisma.order.update({
      where: { id: orderId },
      data: {
        status: status,
        transactionId: transactionId,
        paymentReference: reference,
        paidAmount: amount,
        paymentCompletedAt: status === 'PAID' ? new Date() : null
      }
    });

    res.status(200).json({
      success: true,
      message: 'Order payment status updated successfully',
      data: { orderId, status, transactionId, reference, amount }
    });
  } catch (error) {
    console.error('Order payment update error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message
    });
  }
};

const handleWebhook = async (req, res) => {
  try {
    const { event, order_id, amount, currency, status, transid, channel, reference, msisdn, timestamp } = req.body;

    // Verify webhook signature (optional but recommended)
    const signature = req.headers['x-sonicpesa-signature'];
    if (signature) {
      const crypto = require('crypto');
      const expectedSignature = crypto
        .createHmac('sha256', process.env.SONICPESA_WEBHOOK_SECRET || '')
        .update(JSON.stringify(req.body))
        .digest('hex');
      
      if (signature !== expectedSignature) {
        console.error('Invalid webhook signature');
        return res.status(401).json({
          success: false,
          message: 'Invalid signature'
        });
      }
    }

    // Handle different webhook events
    if (event === 'payment.completed' || event === 'payment.success') {
      // Find order by transaction ID or reference
      const order = await prisma.order.findFirst({
        where: {
          OR: [
            { transactionId: transid },
            { paymentReference: reference }
          ]
        }
      });

      if (!order) {
        console.error('Order not found for webhook:', { transid, reference });
        return res.status(404).json({
          success: false,
          message: 'Order not found'
        });
      }

      // Update order status to PAID
      await prisma.order.update({
        where: { id: order.id },
        data: {
          status: 'PAID',
          transactionId: transid,
          paymentReference: reference,
          paidAmount: amount / 100, // Convert back to shillings
          paymentCompletedAt: new Date()
        }
      });

      console.log('Payment webhook processed successfully:', { orderId: order.id, transid });
    }

    res.status(200).json({
      success: true,
      message: 'Webhook processed successfully'
    });
  } catch (error) {
    console.error('Webhook error:', error);
    res.status(500).json({
      success: false,
      message: 'Webhook processing failed',
      error: error.message
    });
  }
};

module.exports = {
  createPayment,
  checkPaymentStatus,
  updateOrderPayment,
  handleWebhook
};
