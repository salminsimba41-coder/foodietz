const cloudinary = require('../config/cloudinary');
const fs = require('fs');

// Upload image to Cloudinary
var uploadImage = async function(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided'
      });
    }

    // Upload to Cloudinary
    var result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'foodietz/menu',
      transformation: [
        { width: 800, height: 600, crop: 'fill', quality: 'auto' }
      ]
    });

    // Delete local temp file
    fs.unlinkSync(req.file.path);

    res.json({
      success: true,
      message: 'Image uploaded successfully!',
      data: {
        url: result.secure_url,
        publicId: result.public_id
      }
    });
  } catch (error) {
    console.error('Upload image error:', error);

    // Delete local temp file if it exists
    if (req.file && req.file.path) {
      try { fs.unlinkSync(req.file.path); } catch (e) {}
    }

    res.status(500).json({
      success: false,
      message: 'Server error uploading image'
    });
  }
};

module.exports = {
  uploadImage: uploadImage
};