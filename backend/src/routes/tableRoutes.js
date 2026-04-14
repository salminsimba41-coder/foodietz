const express = require('express');
const router = express.Router();
const tableController = require('../controllers/tableController');
const { verifyToken, isRestaurantAdmin } = require('../middleware/auth');

router.use(verifyToken);
router.use(isRestaurantAdmin);

router.get('/', tableController.getTables);
router.post('/', tableController.createTable);
router.put('/:id', tableController.updateTable);
router.delete('/:id', tableController.deleteTable);
router.post('/:id/regenerate-qr', tableController.regenerateQR);

module.exports = router;