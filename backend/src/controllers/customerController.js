const prisma = require('../config/database');

// Simple in-memory cache for menu data (5 minute TTL)
const menuCache = new Map();
const CACHE_TTL = 5 * 60 * 1000; // 5 minutes in milliseconds

// Get restaurant info and menu (when customer scans QR code)
const getRestaurantMenu = async (req, res) => {
  try {
    var restaurantId = req.params.restaurantId;
    var tableId = req.params.tableId;

    // Check cache first
    var cacheKey = restaurantId + '_' + tableId;
    var cached = menuCache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return res.json({
        success: true,
        data: cached.data,
        cached: true
      });
    }

    // Get restaurant details
    var restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
      select: {
        id: true,
        name: true,
        type: true,
        logo: true,
        banner: true,
        rating: true,
        totalRatings: true,
        isActive: true
      }
    });

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found'
      });
    }

    if (!restaurant.isActive) {
      return res.status(403).json({
        success: false,
        message: 'This restaurant is currently unavailable'
      });
    }

    // Get table info
    var table = await prisma.table.findUnique({
      where: { id: tableId },
      select: {
        id: true,
        name: true,
        seats: true,
        isActive: true
      }
    });

    if (!table || !table.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Table not found or inactive'
      });
    }

    // Get available menu items grouped by category
    var menuItems = await prisma.menuItem.findMany({
      where: {
        restaurantId: restaurantId,
        isAvailable: true,
        stock: { gt: 0 }
      },
      orderBy: [
        { category: 'asc' },
        { isPopular: 'desc' },
        { name: 'asc' }
      ]
    });

    // Group items by category
    var groupedMenu = {};
    for (var i = 0; i < menuItems.length; i++) {
      var category = menuItems[i].category;
      if (!groupedMenu[category]) {
        groupedMenu[category] = [];
      }
      groupedMenu[category].push(menuItems[i]);
    }

    // Get categories list
    var categories = Object.keys(groupedMenu);

    // Get popular items
    var popularItems = menuItems.filter(function(item) {
      return item.isPopular === true;
    });

    var responseData = {
      restaurant: restaurant,
      table: table,
      menu: {
        all: menuItems,
        grouped: groupedMenu,
        categories: categories,
        popular: popularItems,
        total: menuItems.length
      }
    };

    // Store in cache
    menuCache.set(cacheKey, {
      data: responseData,
      timestamp: Date.now()
    });

    res.json({
      success: true,
      data: responseData,
      cached: false
    });
  } catch (error) {
    console.error('Get restaurant menu error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching menu'
    });
  }
};

module.exports = {
  getRestaurantMenu
};