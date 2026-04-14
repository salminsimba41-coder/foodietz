const QRCode = require('qrcode');
const path = require('path');
const fs = require('fs');

const generateQRCode = async (data, fileName) => {
  try {
    // Make sure uploads/qrcodes folder exists
    const qrFolder = path.join(__dirname, '../../uploads/qrcodes');
    if (!fs.existsSync(qrFolder)) {
      fs.mkdirSync(qrFolder, { recursive: true });
    }

    const filePath = path.join(qrFolder, fileName + '.png');

    // Generate QR code as image file
    await QRCode.toFile(filePath, data, {
      width: 500,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

    // Also generate as base64 string for preview
    const base64 = await QRCode.toDataURL(data, {
      width: 500,
      margin: 2
    });

    return {
      filePath: '/uploads/qrcodes/' + fileName + '.png',
      base64: base64
    };
  } catch (error) {
    console.error('QR Code generation error:', error);
    throw error;
  }
};

module.exports = generateQRCode;