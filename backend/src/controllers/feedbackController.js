const prisma = require('../config/database');

// Submit feedback (Customer - no auth needed)
const submitFeedback = async (req, res) => {
  try {
    var orderId = req.body.orderId;
    var rating = parseInt(req.body.rating);
    var emoji = req.body.emoji;
    var comment = req.body.comment;

    if (!orderId || !rating) {
      return res.status(400).json({
        success: false,
        message: 'Order ID and rating are required'
      });
    }

    if (rating < 1 || rating > 5) {
      return res.status(400).json({
        success: false,
        message: 'Rating must be between 1 and 5'
      });
    }

    // Check if order exists
    var order = await prisma.order.findUnique({
      where: { id: orderId }
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    // Check if feedback already exists
    var existingFeedback = await prisma.feedback.findUnique({
      where: { orderId: orderId }
    });

    if (existingFeedback) {
      return res.status(400).json({
        success: false,
        message: 'Feedback already submitted for this order'
      });
    }

    // Create feedback
    var feedback = await prisma.feedback.create({
      data: {
        rating: rating,
        emoji: emoji,
        comment: comment,
        orderId: orderId,
        restaurantId: order.restaurantId
      }
    });

    // Update restaurant average rating
    var allFeedbacks = await prisma.feedback.aggregate({
      where: { restaurantId: order.restaurantId },
      _avg: { rating: true },
      _count: { rating: true }
    });

    await prisma.restaurant.update({
      where: { id: order.restaurantId },
      data: {
        rating: Math.round(allFeedbacks._avg.rating * 10) / 10,
        totalRatings: allFeedbacks._count.rating
      }
    });

    res.status(201).json({
      success: true,
      message: 'Thank you for your feedback!',
      data: feedback
    });
  } catch (error) {
    console.error('Submit feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error submitting feedback'
    });
  }
};

// Get all feedbacks for a restaurant (Admin)
const getRestaurantFeedbacks = async (req, res) => {
  try {
    var restaurantId = req.user.restaurantId;
    var rating = req.query.rating ? parseInt(req.query.rating) : null;

    var where = { restaurantId: restaurantId };
    if (rating) {
      where.rating = rating;
    }

    var feedbacks = await prisma.feedback.findMany({
      where: where,
      include: {
        order: {
          select: {
            orderNumber: true,
            table: {
              select: { name: true }
            },
            orderItems: {
              include: {
                menuItem: {
                  select: { name: true }
                }
              }
            }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Get rating summary
    var ratingCounts = {};
    for (var i = 1; i <= 5; i++) {
      ratingCounts[i] = feedbacks.filter(function(f) { return f.rating === i; }).length;
    }

    res.json({
      success: true,
      data: {
        feedbacks: feedbacks,
        total: feedbacks.length,
        ratingCounts: ratingCounts
      }
    });
  } catch (error) {
    console.error('Get feedbacks error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching feedbacks'
    });
  }
};

module.exports = {
  submitFeedback,
  getRestaurantFeedbacks
};