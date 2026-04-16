const cloudinary = require('../config/cloudinary');

// Upload image to Cloudinary
var uploadImage = async function(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided'
      });
    }

    // Convert buffer to base64 for Cloudinary
    var base64Image = 'data:' + req.file.mimetype + ';base64,' + req.file.buffer.toString('base64');

    // Upload to Cloudinary
    var result = await cloudinary.uploader.upload(base64Image, {
      folder: 'foodietz/menu',
      transformation: [
        { width: 800, height: 600, crop: 'fill', quality: 'auto' }
      ]
    });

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
    res.status(500).json({
      success: false,
      message: 'Server error uploading image: ' + error.message
    });
  }
};

module.exports = {
  uploadImage: uploadImage
};