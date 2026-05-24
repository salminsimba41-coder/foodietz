const prisma = require('../config/database');

// Get restaurant dashboard stats
const getDashboardStats = async (req, res) => {
  try {
    var restaurantId = req.user.restaurantId;

    var today = new Date();
    today.setHours(0, 0, 0, 0);

    var thisMonth = new Date();
    thisMonth.setDate(1);
    thisMonth.setHours(0, 0, 0, 0);

    // Today's stats
    var todayOrders = await prisma.order.count({
      where: {
        restaurantId: restaurantId,
        createdAt: { gte: today }
      }
    });

    var todayRevenue = await prisma.order.aggregate({
      where: {
        restaurantId: restaurantId,
        createdAt: { gte: today },
        status: { not: 'REJECTED' }
      },
      _sum: { totalAmount: true }
    });

    var todayCustomers = await prisma.order.groupBy({
      by: ['tableId'],
      where: {
        restaurantId: restaurantId,
        createdAt: { gte: today }
      }
    });

    // Monthly revenue
    var monthlyRevenue = await prisma.order.aggregate({
      where: {
        restaurantId: restaurantId,
        createdAt: { gte: thisMonth },
        status: { not: 'REJECTED' }
      },
      _sum: { totalAmount: true }
    });

    // Restaurant rating
    var restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
      select: { rating: true, totalRatings: true }
    });

    // Popular items today
    var popularItems = await prisma.orderItem.groupBy({
      by: ['menuItemId'],
      where: {
        order: {
          restaurantId: restaurantId,
          createdAt: { gte: today }
        }
      },
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5
    });

    // Get menu item names for popular items
    var popularWithNames = [];
    for (var i = 0; i < popularItems.length; i++) {
      var item = await prisma.menuItem.findUnique({
        where: { id: popularItems[i].menuItemId },
        select: { name: true, image: true }
      });
      popularWithNames.push({
        name: item.name,
        image: item.image,
        totalSold: popularItems[i]._sum.quantity
      });
    }

    // Active tables right now
    var activeTables = await prisma.order.findMany({
      where: {
        restaurantId: restaurantId,
        createdAt: { gte: today },
        status: { in: ['PLACED', 'PREPARING', 'READY'] }
      },
      include: {
        table: { select: { name: true } }
      },
      distinct: ['tableId']
    });

    // Low stock alerts
    var lowStock = await prisma.menuItem.findMany({
      where: {
        restaurantId: restaurantId,
        stock: { lte: 5 },
        isAvailable: true
      },
      select: {
        id: true,
        name: true,
        stock: true
      }
    });

    res.json({
      success: true,
      data: {
        today: {
          orders: todayOrders,
          revenue: todayRevenue._sum.totalAmount || 0,
          customers: todayCustomers.length
        },
        monthly: {
          revenue: monthlyRevenue._sum.totalAmount || 0
        },
        rating: {
          average: restaurant.rating,
          total: restaurant.totalRatings
        },
        popularItems: popularWithNames,
        activeTables: activeTables.map(function(o) {
          return { table: o.table.name, status: o.status };
        }),
        alerts: {
          lowStock: lowStock
        }
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching dashboard stats'
    });
  }
};

// Get sales report
const getSalesReport = async (req, res) => {
  try {
    var restaurantId = req.user.restaurantId;
    var period = req.query.period || 'today';

    var startDate = new Date();

    if (period === 'today') {
      startDate.setHours(0, 0, 0, 0);
    } else if (period === 'week') {
      startDate.setDate(startDate.getDate() - 7);
    } else if (period === 'month') {
      startDate.setDate(1);
      startDate.setHours(0, 0, 0, 0);
    }

    var orders = await prisma.order.findMany({
      where: {
        restaurantId: restaurantId,
        createdAt: { gte: startDate },
        status: { not: 'REJECTED' }
      },
      include: {
        orderItems: {
          include: {
            menuItem: { select: { name: true, category: true } }
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    // Calculate totals
    var totalRevenue = 0;
    var totalOrders = orders.length;
    var categoryBreakdown = {};

    for (var i = 0; i < orders.length; i++) {
      totalRevenue = totalRevenue + orders[i].totalAmount;

      for (var j = 0; j < orders[i].orderItems.length; j++) {
        var cat = orders[i].orderItems[j].menuItem.category;
        if (!categoryBreakdown[cat]) {
          categoryBreakdown[cat] = { count: 0, revenue: 0 };
        }
        categoryBreakdown[cat].count = categoryBreakdown[cat].count + orders[i].orderItems[j].quantity;
        categoryBreakdown[cat].revenue = categoryBreakdown[cat].revenue + (orders[i].orderItems[j].price * orders[i].orderItems[j].quantity);
      }
    }

    var averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    res.json({
      success: true,
      data: {
        period: period,
        totalRevenue: totalRevenue,
        totalOrders: totalOrders,
        averageOrderValue: Math.round(averageOrderValue),
        categoryBreakdown: categoryBreakdown,
        orders: orders
      }
    });
  } catch (error) {
    console.error('Get sales report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching sales report'
    });
  }
};

module.exports = {
  getDashboardStats,
  getSalesReport
};