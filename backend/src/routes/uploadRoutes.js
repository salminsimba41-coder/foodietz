const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/uploadController');
const upload = require('../middleware/upload');
const { verifyToken } = require('../middleware/auth');

// Upload image (any authenticated user)
router.post('/image', verifyToken, upload.single('image'), uploadController.uploadImage);

module.exports = router;