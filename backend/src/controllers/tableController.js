const prisma = require('../config/database');
const generateQRCode = require('../utils/generateQR');

// Get all tables for a restaurant
const getTables = async (req, res) => {
  try {
    var restaurantId = req.user.restaurantId;

    var tables = await prisma.table.findMany({
      where: { restaurantId: restaurantId },
      include: {
        _count: {
          select: { orders: true }
        }
      },
      orderBy: { name: 'asc' }
    });

    res.json({
      success: true,
      data: tables,
      total: tables.length
    });
  } catch (error) {
    console.error('Get tables error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error fetching tables'
    });
  }
};

// Create new table with QR code
const createTable = async (req, res) => {
  try {
    var restaurantId = req.user.restaurantId;
    var name = req.body.name;
    var description = req.body.description;
    var seats = parseInt(req.body.seats) || 4;

    if (!name) {
      return res.status(400).json({
        success: false,
        message: 'Table name is required'
      });
    }

    // Create table first
    var table = await prisma.table.create({
      data: {
        name: name,
        description: description,
        seats: seats,
        restaurantId: restaurantId
      }
    });

    // Generate QR code URL
    var frontendUrl = process.env.FRONTEND_URL;
    if (!frontendUrl) {
      console.error('FRONTEND_URL environment variable not set!');
      frontendUrl = 'http://localhost:3000';
    }
    console.log('Using FRONTEND_URL for QR:', frontendUrl);
    var qrData = frontendUrl + '/menu/' + restaurantId + '/' + table.id;
    var fileName = 'table_' + table.id;

    var qrResult = await generateQRCode(qrData, fileName);

    // Update table with QR code info
    table = await prisma.table.update({
      where: { id: table.id },
      data: {
        qrCode: qrResult.base64,
        qrCodeUrl: qrResult.filePath
      }
    });

    res.status(201).json({
      success: true,
      message: 'Table created with QR code successfully!',
      data: table
    });
  } catch (error) {
    console.error('Create table error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating table'
    });
  }
};

// Update table
const updateTable = async (req, res) => {
  try {
    var tableId = req.params.id;

    var table = await prisma.table.update({
      where: { id: tableId },
      data: {
        name: req.body.name,
        description: req.body.description,
        seats: req.body.seats ? parseInt(req.body.seats) : undefined,
        isActive: req.body.isActive
      }
    });

    res.json({
      success: true,
      message: 'Table updated successfully!',
      data: table
    });
  } catch (error) {
    console.error('Update table error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error updating table'
    });
  }
};

// Delete table
const deleteTable = async (req, res) => {
  try {
    var tableId = req.params.id;

    await prisma.table.delete({
      where: { id: tableId }
    });

    res.json({
      success: true,
      message: 'Table deleted successfully!'
    });
  } catch (error) {
    console.error('Delete table error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error deleting table'
    });
  }
};

// Regenerate QR code for table
const regenerateQR = async (req, res) => {
  try {
    var tableId = req.params.id;
    var restaurantId = req.user.restaurantId;

    var frontendUrl = process.env.FRONTEND_URL;
    if (!frontendUrl) {
      console.error('FRONTEND_URL environment variable not set!');
      frontendUrl = 'http://localhost:3000';
    }
    console.log('Using FRONTEND_URL for QR regenerate:', frontendUrl);
    var qrData = frontendUrl + '/menu/' + restaurantId + '/' + tableId;
    var fileName = 'table_' + tableId;

    var qrResult = await generateQRCode(qrData, fileName);

    var table = await prisma.table.update({
      where: { id: tableId },
      data: {
        qrCode: qrResult.base64,
        qrCodeUrl: qrResult.filePath
      }
    });

    res.json({
      success: true,
      message: 'QR code regenerated successfully!',
      data: table
    });
  } catch (error) {
    console.error('Regenerate QR error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error regenerating QR code'
    });
  }
};

module.exports = {
  getTables,
  createTable,
  updateTable,
  deleteTable,
  regenerateQR
};