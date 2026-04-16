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
    } catch (emailError) {
      console.error('❌ Failed to send welcome email:', emailError.message);
      console.log('Admin credentials:', { email: adminEmail, password: adminPassword });
      // Don't fail the request if email fails - restaurant is still created
    }

    res.status(201).json({
      success: true,
      message: 'Restaurant created successfully!',
      data: restaurant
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

module.exports = {
  getAllRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  suspendRestaurant,
  reactivateRestaurant,
  updatePlan,
  deleteRestaurant,
  getPlatformStats
};