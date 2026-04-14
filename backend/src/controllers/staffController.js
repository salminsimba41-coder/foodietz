const bcrypt = require('bcryptjs');
const prisma = require('../config/database');
const sendEmail = require('../utils/sendEmail');

// Get all chefs for a restaurant
const getChefs = async (req, res) => {
  try {
    var restaurantId = req.user.restaurantId;

    var chefs = await prisma.chef.findMany({
      where: { restaurantId: restaurantId },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isActive: true,
        createdAt: true
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      success: true,
      data: chefs,
      total: chefs.length
    });
  } catch (error) {
    console.error('Get chefs error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching chefs'
    });
  }
};

// Add new chef
const addChef = async (req, res) => {
  try {
    var restaurantId = req.user.restaurantId;
    var name = req.body.name;
    var email = req.body.email;
    var phone = req.body.phone;
    var tempPassword = req.body.password || 'ChefTemp@2025';

    if (!name || !email) {
      return res.status(400).json({
        success: false,
        message: 'Name and email are required'
      });
    }

    // Check if email already exists
    var existing = await prisma.chef.findUnique({
      where: { email: email }
    });

    if (existing) {
      return res.status(400).json({
        success: false,
        message: 'Email already exists'
      });
    }

    var hashedPassword = await bcrypt.hash(tempPassword, 12);

    var chef = await prisma.chef.create({
      data: {
        name: name,
        email: email,
        phone: phone,
        password: hashedPassword,
        restaurantId: restaurantId
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isActive: true,
        createdAt: true
      }
    });

    // Send email with login details
    var restaurant = await prisma.restaurant.findUnique({
      where: { id: restaurantId }
    });

    var emailHtml = '<h1>Welcome to Foodie TZ Kitchen!</h1>' +
      '<p>You have been added as a Chef at <strong>' + restaurant.name + '</strong></p>' +
      '<p>Login details:</p>' +
      '<p>Email: ' + email + '</p>' +
      '<p>Password: ' + tempPassword + '</p>' +
      '<p>Please change your password after first login.</p>';

    await sendEmail(email, 'Foodie TZ - Chef Account Created', emailHtml);

    res.status(201).json({
      success: true,
      message: 'Chef added successfully!',
      data: chef
    });
  } catch (error) {
    console.error('Add chef error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error adding chef'
    });
  }
};

// Toggle chef active status
const toggleChefStatus = async (req, res) => {
  try {
    var chefId = req.params.id;

    var chef = await prisma.chef.findUnique({
      where: { id: chefId }
    });

    var updatedChef = await prisma.chef.update({
      where: { id: chefId },
      data: { isActive: !chef.isActive },
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true
      }
    });

    res.json({
      success: true,
      message: 'Chef status updated to ' + (updatedChef.isActive ? 'Active' : 'Inactive'),
      data: updatedChef
    });
  } catch (error) {
    console.error('Toggle chef status error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error toggling chef status'
    });
  }
};

// Remove chef
const removeChef = async (req, res) => {
  try {
    var chefId = req.params.id;

    await prisma.chef.delete({
      where: { id: chefId }
    });

    res.json({
      success: true,
      message: 'Chef removed successfully!'
    });
  } catch (error) {
    console.error('Remove chef error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error removing chef'
    });
  }
};

module.exports = {
  getChefs,
  addChef,
  toggleChefStatus,
  removeChef
};