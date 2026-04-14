const prisma = require('../config/database');

// Get all menu items for a restaurant
const getMenuItems = async (req, res) => {
  try {
    var restaurantId = req.params.restaurantId || req.user.restaurantId;

    var menuItems = await prisma.menuItem.findMany({
      where: { restaurantId: restaurantId },
      orderBy: { category: 'asc' }
    });

    res.json({
      success: true,
      data: menuItems,
      total: menuItems.length
    });
  } catch (error) {
    console.error('Get menu items error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching menu items'
    });
  }
};

// Get menu items by category
const getMenuByCategory = async (req, res) => {
  try {
    var restaurantId = req.params.restaurantId;
    var category = req.params.category;

    var menuItems = await prisma.menuItem.findMany({
      where: {
        restaurantId: restaurantId,
        category: category,
        isAvailable: true
      },
      orderBy: { name: 'asc' }
    });

    res.json({
      success: true,
      data: menuItems
    });
  } catch (error) {
    console.error('Get menu by category error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching menu by category'
    });
  }
};

// Search menu items
const searchMenu = async (req, res) => {
  try {
    var restaurantId = req.params.restaurantId;
    var query = req.query.q;

    var menuItems = await prisma.menuItem.findMany({
      where: {
        restaurantId: restaurantId,
        isAvailable: true,
        OR: [
          { name: { contains: query, mode: 'insensitive' } },
          { description: { contains: query, mode: 'insensitive' } }
        ]
      }
    });

    res.json({
      success: true,
      data: menuItems
    });
  } catch (error) {
    console.error('Search menu error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error searching menu'
    });
  }
};

// Create new menu item
const createMenuItem = async (req, res) => {
  try {
    var restaurantId = req.user.restaurantId;
    var name = req.body.name;
    var description = req.body.description;
    var price = parseFloat(req.body.price);
    var category = req.body.category || 'MAIN';
    var prepTime = parseInt(req.body.prepTime) || 15;
    var isInstant = req.body.isInstant || false;
    var stock = parseInt(req.body.stock) || 100;
    var isSpicy = req.body.isSpicy || false;
    var isHalal = req.body.isHalal || false;
    var isVegan = req.body.isVegan || false;
    var isPopular = req.body.isPopular || false;
    var image = req.body.image || null;

    if (!name || !price) {
      return res.status(400).json({
        success: false,
        message: 'Name and price are required'
      });
    }

    var menuItem = await prisma.menuItem.create({
      data: {
        name: name,
        description: description,
        price: price,
        image: image,
        category: category,
        prepTime: prepTime,
        isInstant: isInstant,
        stock: stock,
        isSpicy: isSpicy,
        isHalal: isHalal,
        isVegan: isVegan,
        isPopular: isPopular,
        restaurantId: restaurantId
      }
    });

    res.status(201).json({
      success: true,
      message: 'Menu item created successfully!',
      data: menuItem
    });
  } catch (error) {
    console.error('Create menu item error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating menu item'
    });
  }
};

// Update menu item
const updateMenuItem = async (req, res) => {
  try {
    var itemId = req.params.id;

    var menuItem = await prisma.menuItem.update({
      where: { id: itemId },
      data: req.body
    });

    res.json({
      success: true,
      message: 'Menu item updated successfully!',
      data: menuItem
    });
  } catch (error) {
    console.error('Update menu item error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating menu item'
    });
  }
};

// Toggle menu item availability
const toggleAvailability = async (req, res) => {
  try {
    var itemId = req.params.id;

    var item = await prisma.menuItem.findUnique({
      where: { id: itemId }
    });

    var updatedItem = await prisma.menuItem.update({
      where: { id: itemId },
      data: { isAvailable: !item.isAvailable }
    });

    res.json({
      success: true,
      message: 'Availability toggled to ' + (updatedItem.isAvailable ? 'Available' : 'Sold Out'),
      data: updatedItem
    });
  } catch (error) {
    console.error('Toggle availability error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error toggling availability'
    });
  }
};

// Update stock
const updateStock = async (req, res) => {
  try {
    var itemId = req.params.id;
    var stock = parseInt(req.body.stock);

    var menuItem = await prisma.menuItem.update({
      where: { id: itemId },
      data: { stock: stock }
    });

    res.json({
      success: true,
      message: 'Stock updated successfully!',
      data: menuItem
    });
  } catch (error) {
    console.error('Update stock error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating stock'
    });
  }
};

// Delete menu item
const deleteMenuItem = async (req, res) => {
  try {
    var itemId = req.params.id;

    await prisma.menuItem.delete({
      where: { id: itemId }
    });

    res.json({
      success: true,
      message: 'Menu item deleted successfully!'
    });
  } catch (error) {
    console.error('Delete menu item error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting menu item'
    });
  }
};

module.exports = {
  getMenuItems,
  getMenuByCategory,
  searchMenu,
  createMenuItem,
  updateMenuItem,
  toggleAvailability,
  updateStock,
  deleteMenuItem
};