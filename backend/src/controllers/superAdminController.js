const bcrypt = require('bcryptjs');
const prisma = require('../config/database');
const sendEmail = require('../utils/sendEmail');

// Get all restaurants (Super Admin Dashboard Home)
const getAllRestaurants = async (req, res) => {
  try {
    var restaurants = await prisma.restaurant.findMany({
      include: {
        admins: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        },
        _count: {
          select: {
            orders: true,
            tables: true,
            menuItems: true,
            chefs: true,
            feedbacks: true
          }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      success: true,
      message: 'All restaurants fetched successfully',
      data: restaurants,
      total: restaurants.length
    });
  } catch (error) {
    console.error('Get all restaurants error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching restaurants'
    });
  }
};

// Get single restaurant details
const getRestaurantById = async (req, res) => {
  try {
    var restaurantId = req.params.id;

    var restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId },
      include: {
        admins: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        },
        chefs: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
            isActive: true
          }
        },
        tables: true,
        _count: {
          select: {
            orders: true,
            menuItems: true,
            feedbacks: true
          }
        }
      }
    });

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: 'Restaurant not found'
      });
    }

    res.json({
      success: true,
      data: restaurant
    });
  } catch (error) {
    console.error('Get restaurant error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching restaurant'
    });
  }
};

// Create new restaurant with admin account
const createRestaurant = async (req, res) => {
  try {
    var name = req.body.name;
    var type = req.body.type;
    var address = req.body.address;
    var city = req.body.city;
    var phone = req.body.phone;
    var plan = req.body.plan || 'TRIAL';
    var setupFeePaid = req.body.setupFeePaid || false;
    var adminName = req.body.adminName;
    var adminEmail = req.body.adminEmail;
    var adminPhone = req.body.adminPhone;
    var adminPassword = req.body.adminPassword || 'TempPass@2025';

    // Validate required fields
    if (!name || !type || !address || !city || !phone || !adminName || !adminEmail) {
      return res.status(400).json({
        success: false,
        message: 'All required fields must be filled'
      });
    }

    // Check if admin email already exists
    var existingAdmin = await prisma.restaurantAdmin.findUnique({
      where: { email: adminEmail }
    });

    if (existingAdmin) {
      return res.status(400).json({
        success: false,
        message: 'Admin email already exists'
      });
    }

    // Calculate plan expiry
    var planExpiresAt = null;
    if (plan === 'TRIAL') {
      planExpiresAt = new Date();
      planExpiresAt.setDate(planExpiresAt.getDate() + 14); // 14 days trial
    } else {
      planExpiresAt = new Date();
      planExpiresAt.setDate(planExpiresAt.getDate() + 30); // 30 days
    }

    // Hash admin password
    var hashedPassword = await bcrypt.hash(adminPassword, 12);

    // Create restaurant and admin together
    var logo = req.body.logo || null;
    var banner = req.body.banner || null;

    var restaurant = await prisma.restaurant.create({
      data: {
        name: name,
        type: type,
        address: address,
        city: city,
        phone: phone,
        logo: logo,
        banner: banner,
        plan: plan,
        planExpiresAt: planExpiresAt,
        setupFeePaid: setupFeePaid,
        admins: {
          create: {
            name: adminName,
            email: adminEmail,
            phone: adminPhone,
            password: hashedPassword
          }
        }
      },
      include: {
        admins: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true
          }
        }
      }
    });

    // Send welcome email to restaurant admin
    try {
      var emailHtml = '<h1>Welcome to Foodie TZ!</h1>' +
        '<p>Your restaurant <strong>' + name + '</strong> has been registered.</p>' +
        '<p>Login details:</p>' +
        '<p>Email: ' + adminEmail + '</p>' +
        '<p>Password: ' + adminPassword + '</p>' +
        '<p>Please change your password after first login.</p>';

      await sendEmail(adminEmail, 'Welcome to Foodie TZ - Your Login Details', emailHtml);
      console.log('✅ Welcome email sent to:', adminEmail);
      var emailSent = true;
      var emailError = null;
    } catch (emailError) {
      console.error('❌ Failed to send welcome email:', emailError.message);
      console.log('Admin credentials:', { email: adminEmail, password: adminPassword });
      // Don't fail the request if email fails - restaurant is still created
      var emailSent = false;
      var emailError = emailError.message;
    }

    res.status(201).json({
      success: true,
      message: 'Restaurant created successfully!',
      data: restaurant,
      email: {
        sent: emailSent,
        adminEmail: adminEmail,
        adminPassword: adminPassword,
        error: emailError
      }
    });
  } catch (error) {
    console.error('Create restaurant error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating restaurant'
    });
  }
};

// Update restaurant details
const updateRestaurant = async (req, res) => {
  try {
    var restaurantId = req.params.id;

    var restaurant = await prisma.restaurant.update({
      where: { id: restaurantId },
      data: req.body
    });

    res.json({
      success: true,
      message: 'Restaurant updated successfully!',
      data: restaurant
    });
  } catch (error) {
    console.error('Update restaurant error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating restaurant'
    });
  }
};

// Suspend restaurant
const suspendRestaurant = async (req, res) => {
  try {
    var restaurantId = req.params.id;

    var restaurant = await prisma.restaurant.update({
      where: { id: restaurantId },
      data: { isActive: false }
    });

    res.json({
      success: true,
      message: 'Restaurant suspended successfully',
      data: restaurant
    });
  } catch (error) {
    console.error('Suspend restaurant error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error suspending restaurant'
    });
  }
};

// Reactivate restaurant
const reactivateRestaurant = async (req, res) => {
  try {
    var restaurantId = req.params.id;

    var restaurant = await prisma.restaurant.update({
      where: { id: restaurantId },
      data: { isActive: true }
    });

    res.json({
      success: true,
      message: 'Restaurant reactivated successfully',
      data: restaurant
    });
  } catch (error) {
    console.error('Reactivate restaurant error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error reactivating restaurant'
    });
  }
};

// Update restaurant subscription plan
const updatePlan = async (req, res) => {
  try {
    var restaurantId = req.params.id;
    var plan = req.body.plan;
    var days = req.body.days || 30;

    var planExpiresAt = new Date();
    planExpiresAt.setDate(planExpiresAt.getDate() + days);

    var restaurant = await prisma.restaurant.update({
      where: { id: restaurantId },
      data: {
        plan: plan,
        planExpiresAt: planExpiresAt
      }
    });

    res.json({
      success: true,
      message: 'Subscription plan updated successfully!',
      data: restaurant
    });
  } catch (error) {
    console.error('Update plan error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating plan'
    });
  }
};

// Delete restaurant
const deleteRestaurant = async (req, res) => {
  try {
    var restaurantId = req.params.id;

    await prisma.restaurant.delete({
      where: { id: restaurantId }
    });

    res.json({
      success: true,
      message: 'Restaurant deleted successfully'
    });
  } catch (error) {
    console.error('Delete restaurant error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting restaurant'
    });
  }
};

// Get platform overview stats (Super Admin Dashboard Home)
const getPlatformStats = async (req, res) => {
  try {
    var today = new Date();
    today.setHours(0, 0, 0, 0);

    var totalRestaurants = await prisma.restaurant.count();
    var activeRestaurants = await prisma.restaurant.count({
      where: { isActive: true }
    });
    var inactiveRestaurants = await prisma.restaurant.count({
      where: { isActive: false }
    });
    var trialRestaurants = await prisma.restaurant.count({
      where: { plan: 'TRIAL' }
    });

    var todayOrders = await prisma.order.count({
      where: {
        createdAt: { gte: today }
      }
    });

    var totalOrders = await prisma.order.count();

    var todayRevenue = await prisma.order.aggregate({
      where: {
        createdAt: { gte: today },
        status: { not: 'REJECTED' }
      },
      _sum: { totalAmount: true }
    });

    var totalCustomersToday = await prisma.order.groupBy({
      by: ['tableId'],
      where: {
        createdAt: { gte: today }
      }
    });

    res.json({
      success: true,
      data: {
        restaurants: {
          total: totalRestaurants,
          active: activeRestaurants,
          inactive: inactiveRestaurants,
          trial: trialRestaurants
        },
        orders: {
          today: todayOrders,
          total: totalOrders
        },
        revenue: {
          today: todayRevenue._sum.totalAmount || 0
        },
        customersToday: totalCustomersToday.length
      }
    });
  } catch (error) {
    console.error('Get platform stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching platform stats'
    });
  }
};

// Get comprehensive dashboard analytics
const getDashboardAnalytics = async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);
    
    const monthAgo = new Date(today);
    monthAgo.setDate(monthAgo.getDate() - 30);

    // Restaurant statistics
    const totalRestaurants = await prisma.restaurant.count();
    const activeRestaurants = await prisma.restaurant.count({ where: { isActive: true } });
    const inactiveRestaurants = await prisma.restaurant.count({ where: { isActive: false } });
    const trialRestaurants = await prisma.restaurant.count({ where: { plan: 'trial' } });
    const newRestaurantsThisWeek = await prisma.restaurant.count({
      where: { createdAt: { gte: weekAgo } }
    });
    const newRestaurantsThisMonth = await prisma.restaurant.count({
      where: { createdAt: { gte: monthAgo } }
    });

    // User statistics
    const totalAdmins = await prisma.restaurantAdmin.count();
    const totalChefs = await prisma.chef.count();
    const activeChefs = await prisma.chef.count({ where: { isActive: true } });
    const inactiveChefs = await prisma.chef.count({ where: { isActive: false } });

    // Order statistics
    const totalOrders = await prisma.order.count();
    const ordersToday = await prisma.order.count({
      where: { createdAt: { gte: today } }
    });
    const ordersThisWeek = await prisma.order.count({
      where: { createdAt: { gte: weekAgo } }
    });
    const ordersThisMonth = await prisma.order.count({
      where: { createdAt: { gte: monthAgo } }
    });

    // Revenue statistics
    const revenueToday = await prisma.order.aggregate({
      where: { createdAt: { gte: today } },
      _sum: { totalAmount: true }
    });
    const revenueThisMonth = await prisma.order.aggregate({
      where: { createdAt: { gte: monthAgo } },
      _sum: { totalAmount: true }
    });
    const totalRevenue = await prisma.order.aggregate({
      _sum: { totalAmount: true }
    });

    // Recent activity - last 10 restaurants created
    const recentRestaurants = await prisma.restaurant.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
        plan: true,
        createdAt: true
      }
    });

    // Plan distribution
    const planDistribution = await prisma.restaurant.groupBy({
      by: ['plan'],
      _count: { plan: true }
    });

    res.json({
      success: true,
      data: {
        restaurants: {
          total: totalRestaurants,
          active: activeRestaurants,
          inactive: inactiveRestaurants,
          trial: trialRestaurants,
          newThisWeek: newRestaurantsThisWeek,
          newThisMonth: newRestaurantsThisMonth,
          planDistribution: planDistribution.map(p => ({
            plan: p.plan,
            count: p._count.plan
          }))
        },
        users: {
          totalAdmins: totalAdmins,
          totalChefs: totalChefs,
          activeChefs: activeChefs,
          inactiveChefs: inactiveChefs,
          totalUsers: totalAdmins + totalChefs
        },
        orders: {
          total: totalOrders,
          today: ordersToday,
          thisWeek: ordersThisWeek,
          thisMonth: ordersThisMonth
        },
        revenue: {
          today: revenueToday._sum.totalAmount || 0,
          thisMonth: revenueThisMonth._sum.totalAmount || 0,
          total: totalRevenue._sum.totalAmount || 0
        },
        recentActivity: {
          newRestaurants: recentRestaurants
        }
      }
    });
  } catch (error) {
    console.error('Get dashboard analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching dashboard analytics'
    });
  }
};

// Search and filter restaurants
const searchRestaurants = async (req, res) => {
  try {
    const { query, status, plan, sortBy = 'createdAt', sortOrder = 'desc' } = req.query;
    
    let whereClause = {};
    
    // Text search across name, email, phone, address
    if (query) {
      whereClause.OR = [
        { name: { contains: query, mode: 'insensitive' } },
        { email: { contains: query, mode: 'insensitive' } },
        { phone: { contains: query, mode: 'insensitive' } },
        { address: { contains: query, mode: 'insensitive' } }
      ];
    }
    
    // Filter by status
    if (status === 'active') {
      whereClause.isActive = true;
    } else if (status === 'inactive') {
      whereClause.isActive = false;
    }
    
    // Filter by plan
    if (plan && plan !== 'all') {
      whereClause.plan = plan;
    }
    
    // Build order by
    let orderBy = {};
    if (sortBy === 'name') {
      orderBy.name = sortOrder;
    } else if (sortBy === 'orders') {
      // This requires a more complex query, defaulting to createdAt
      orderBy.createdAt = sortOrder;
    } else {
      orderBy.createdAt = sortOrder;
    }
    
    const restaurants = await prisma.restaurant.findMany({
      where: whereClause,
      orderBy: orderBy,
      include: {
        admins: {
          select: { id: true, name: true, email: true }
        },
        _count: {
          select: {
            menuItems: true,
            orders: true,
            chefs: true
          }
        }
      }
    });
    
    res.json({
      success: true,
      data: restaurants,
      total: restaurants.length,
      filters: {
        query: query || null,
        status: status || 'all',
        plan: plan || 'all'
      }
    });
  } catch (error) {
    console.error('Search restaurants error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error searching restaurants'
    });
  }
};

module.exports = {
  getAllRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  suspendRestaurant,
  reactivateRestaurant,
  updatePlan,
  deleteRestaurant,
  getPlatformStats,
  getDashboardAnalytics,
  searchRestaurants
};