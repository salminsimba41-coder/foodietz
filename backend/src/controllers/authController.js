const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../config/database');

// Generate JWT Token
const generateToken = (id, email, role, restaurantId) => {
  return jwt.sign(
    { id: id, email: email, role: role, restaurantId: restaurantId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

// Super Admin Login
const superAdminLogin = async (req, res) => {
  try {
    var email = req.body.email;
    var password = req.body.password;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    // Find super admin
    var superAdmin = await prisma.superAdmin.findUnique({
      where: { email: email }
    });

    console.log('🔍 SuperAdmin lookup for:', email);
    console.log('   User found:', !!superAdmin);

    if (!superAdmin) {
      console.log('   ❌ User not found in database');
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    console.log('   User ID:', superAdmin.id);
    console.log('   Stored hash:', superAdmin.password.substring(0, 30) + '...');

    // Check password
    var isMatch = await bcrypt.compare(password, superAdmin.password);
    console.log('   Password match:', isMatch);

    if (!isMatch) {
      console.log('   ❌ Password does not match');
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    console.log('   ✅ Password matches!');

    // Generate token
    var token = generateToken(superAdmin.id, superAdmin.email, 'SUPER_ADMIN', null);

    res.json({
      success: true,
      message: 'Super Admin logged in successfully!',
      data: {
        id: superAdmin.id,
        name: superAdmin.name,
        email: superAdmin.email,
        role: 'SUPER_ADMIN'
      },
      token: token
    });
  } catch (error) {
    console.error('Super Admin login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
};

// Restaurant Admin Login
const restaurantAdminLogin = async (req, res) => {
  try {
    var email = req.body.email;
    var password = req.body.password;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    var admin = await prisma.restaurantAdmin.findUnique({
      where: { email: email },
      include: { restaurant: true }
    });

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    // Check if restaurant is active
    if (!admin.restaurant.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your restaurant account is suspended. Contact Foodie TZ support.'
      });
    }

    var isMatch = await bcrypt.compare(password, admin.password);

    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    var token = generateToken(admin.id, admin.email, 'RESTAURANT_ADMIN', admin.restaurantId);

    res.json({
      success: true,
      message: 'Restaurant Admin logged in successfully!',
      data: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: 'RESTAURANT_ADMIN',
        restaurant: {
          id: admin.restaurant.id,
          name: admin.restaurant.name,
          plan: admin.restaurant.plan
        }
      },
      token: token
    });
  } catch (error) {
    console.error('Restaurant Admin login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
};

// Chef Login
const chefLogin = async (req, res) => {
  try {
    var email = req.body.email;
    var password = req.body.password;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required'
      });
    }

    var chef = await prisma.chef.findUnique({
      where: { email: email },
      include: { restaurant: true }
    });

    console.log('🔍 Chef lookup for:', email);
    console.log('   User found:', !!chef);

    if (!chef) {
      console.log('   ❌ Chef not found in database');
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    console.log('   Chef ID:', chef.id);
    console.log('   Stored hash:', chef.password.substring(0, 30) + '...');
    console.log('   Chef isActive:', chef.isActive);
    console.log('   Restaurant isActive:', chef.restaurant?.isActive);

    if (!chef.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Your account is deactivated. Contact your restaurant admin.'
      });
    }

    if (!chef.restaurant.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Restaurant account is suspended. Contact Foodie TZ support.'
      });
    }

    var isMatch = await bcrypt.compare(password, chef.password);
    console.log('   Password match:', isMatch);

    if (!isMatch) {
      console.log('   ❌ Password does not match');
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password'
      });
    }

    console.log('   ✅ Password matches!');

    var token = generateToken(chef.id, chef.email, 'CHEF', chef.restaurantId);

    res.json({
      success: true,
      message: 'Chef logged in successfully!',
      data: {
        id: chef.id,
        name: chef.name,
        email: chef.email,
        role: 'CHEF',
        restaurant: {
          id: chef.restaurant.id,
          name: chef.restaurant.name
        }
      },
      token: token
    });
  } catch (error) {
    console.error('Chef login error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during login'
    });
  }
};

// Create Initial Super Admin (run once)
const createSuperAdmin = async (req, res) => {
  try {
    // Check if super admin already exists
    var existingAdmin = await prisma.superAdmin.findFirst();

    if (existingAdmin) {
      return res.status(400).json({
        success: false,
        message: 'Super Admin already exists!'
      });
    }

    var hashedPassword = await bcrypt.hash(process.env.SUPER_ADMIN_PASSWORD, 12);

    var superAdmin = await prisma.superAdmin.create({
      data: {
        name: 'Foodie TZ Super Admin',
        email: process.env.SUPER_ADMIN_EMAIL,
        password: hashedPassword
      }
    });

    res.status(201).json({
      success: true,
      message: 'Super Admin created successfully!',
      data: {
        id: superAdmin.id,
        name: superAdmin.name,
        email: superAdmin.email
      }
    });
  } catch (error) {
    console.error('Create super admin error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating super admin'
    });
  }
};

module.exports = {
  superAdminLogin,
  restaurantAdminLogin,
  chefLogin,
  createSuperAdmin
};