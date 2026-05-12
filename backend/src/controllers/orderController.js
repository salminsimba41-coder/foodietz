const prisma = require('../config/database');

// Generate unique order number
const generateOrderNumber = () => {
  var prefix = 'FD';
  var timestamp = Date.now().toString().slice(-6);
  var random = Math.floor(Math.random() * 100).toString().padStart(2, '0');
  return prefix + timestamp + random;
};

// Place new order (Customer - no auth needed)
const placeOrder = async (req, res) => {
  try {
    var restaurantId = req.body.restaurantId;
    var tableId = req.body.tableId;
    var items = req.body.items; // array of { menuItemId, quantity, notes }
    var specialNote = req.body.specialNote;

    if (!restaurantId || !tableId || !items || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Restaurant, table, and at least one item are required'
      });
    }

    // Calculate total amount and estimated time
    var totalAmount = 0;
    var maxPrepTime = 0;
    var orderItems = [];

    for (var i = 0; i < items.length; i++) {
      var menuItem = await prisma.menuItem.findUnique({
        where: { id: items[i].menuItemId }
      });

      if (!menuItem) {
        return res.status(400).json({
          success: false,
          message: 'Menu item not found: ' + items[i].menuItemId
        });
      }

      if (!menuItem.isAvailable) {
        return res.status(400).json({
          success: false,
          message: menuItem.name + ' is currently sold out'
        });
      }

      if (menuItem.stock < items[i].quantity) {
        return res.status(400).json({
          success: false,
          message: 'Only ' + menuItem.stock + ' of ' + menuItem.name + ' available'
        });
      }

      var itemTotal = menuItem.price * items[i].quantity;
      totalAmount = totalAmount + itemTotal;

      if (menuItem.prepTime > maxPrepTime) {
        maxPrepTime = menuItem.prepTime;
      }

      orderItems.push({
        menuItemId: items[i].menuItemId,
        quantity: items[i].quantity,
        price: menuItem.price,
        notes: items[i].notes || null
      });
    }

    // Create order with items
    var order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        totalAmount: totalAmount,
        estimatedTime: maxPrepTime,
        specialNote: specialNote,
        restaurantId: restaurantId,
        tableId: tableId,
        orderItems: {
          create: orderItems
        }
      },
      include: {
        orderItems: {
          include: { menuItem: true }
        },
        table: true
      }
    });

    // Update stock for each item
    for (var j = 0; j < items.length; j++) {
      await prisma.menuItem.update({
        where: { id: items[j].menuItemId },
        data: {
          stock: { decrement: items[j].quantity }
        }
      });
    }

    // Emit real time event to kitchen
    var io = req.app.get('io');
    io.to('kitchen_' + restaurantId).emit('new_order', {
      message: 'New order received!',
      order: order
    });

    res.status(201).json({
      success: true,
      message: 'Order placed successfully!',
      data: order
    });
  } catch (error) {
    console.error('Place order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error placing order'
    });
  }
};

// Get all orders for kitchen (Chef dashboard)
const getKitchenOrders = async (req, res) => {
  try {
    var restaurantId = req.user.restaurantId;

    var today = new Date();
    today.setHours(0, 0, 0, 0);

    var orders = await prisma.order.findMany({
      where: {
        restaurantId: restaurantId,
        createdAt: { gte: today }
      },
      include: {
        orderItems: {
          include: { menuItem: true }
        },
        table: true
      },
      orderBy: { createdAt: 'desc' }
    });

    // Group orders by status for kitchen display
    var newOrders = orders.filter(function(o) { return o.status === 'PLACED'; });
    var preparingOrders = orders.filter(function(o) { return o.status === 'PREPARING'; });
    var readyOrders = orders.filter(function(o) { return o.status === 'READY'; });
    var servedOrders = orders.filter(function(o) { return o.status === 'SERVED'; });

    res.json({
      success: true,
      data: {
        all: orders,
        new: newOrders,
        preparing: preparingOrders,
        ready: readyOrders,
        served: servedOrders,
        counts: {
          new: newOrders.length,
          preparing: preparingOrders.length,
          ready: readyOrders.length,
          served: servedOrders.length,
          total: orders.length
        }
      }
    });
  } catch (error) {
    console.error('Get kitchen orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching kitchen orders'
    });
  }
};

// Update order status (Chef)
const updateOrderStatus = async (req, res) => {
  try {
    var orderId = req.params.id;
    var status = req.body.status;
    var rejectionReason = req.body.rejectionReason;

    var updateData = { status: status };

    if (status === 'REJECTED' && rejectionReason) {
      updateData.rejectionReason = rejectionReason;
    }

    var order = await prisma.order.update({
      where: { id: orderId },
      data: updateData,
      include: {
        orderItems: {
          include: { menuItem: true }
        },
        table: true
      }
    });

    // If rejected restore stock
    if (status === 'REJECTED') {
      for (var i = 0; i < order.orderItems.length; i++) {
        await prisma.menuItem.update({
          where: { id: order.orderItems[i].menuItemId },
          data: {
            stock: { increment: order.orderItems[i].quantity }
          }
        });
      }
    }

    // Emit real time update to customer tracking
    var io = req.app.get('io');
    io.to('order_' + orderId).emit('order_status_update', {
      message: 'Order status updated!',
      order: order
    });

    // Also update kitchen screens
    io.to('kitchen_' + order.restaurantId).emit('order_updated', {
      message: 'Order status changed',
      order: order
    });

    res.json({
      success: true,
      message: 'Order status updated to ' + status,
      data: order
    });
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating order status'
    });
  }
};

// Track order (Customer - no auth needed)
const trackOrder = async (req, res) => {
  try {
    var orderId = req.params.id;

    var order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        orderItems: {
          include: { menuItem: true }
        },
        table: true,
        restaurant: {
          select: {
            name: true,
            phone: true
          }
        }
      }
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: 'Order not found'
      });
    }

    res.json({
      success: true,
      data: order
    });
  } catch (error) {
    console.error('Track order error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error tracking order'
    });
  }
};

// Get all orders for restaurant admin
const getRestaurantOrders = async (req, res) => {
  try {
    var restaurantId = req.user.restaurantId;
    var page = parseInt(req.query.page) || 1;
    var limit = parseInt(req.query.limit) || 20;
    var skip = (page - 1) * limit;
    var status = req.query.status;

    var where = { restaurantId: restaurantId };

    if (status) {
      where.status = status;
    }

    var orders = await prisma.order.findMany({
      where: where,
      include: {
        orderItems: {
          include: { menuItem: true }
        },
        table: true
      },
      orderBy: { createdAt: 'desc' },
      skip: skip,
      take: limit
    });

    var total = await prisma.order.count({ where: where });

    res.json({
      success: true,
      data: orders,
      pagination: {
        page: page,
        limit: limit,
        total: total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Get restaurant orders error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching restaurant orders'
    });
  }
};

module.exports = {
  placeOrder,
  getKitchenOrders,
  updateOrderStatus,
  trackOrder,
  getRestaurantOrders
};