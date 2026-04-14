const express = require('express');
const router = express.Router();
const staffController = require('../controllers/staffController');
const { verifyToken, isRestaurantAdmin } = require('../middleware/auth');

router.use(verifyToken);
router.use(isRestaurantAdmin);

router.get('/chefs', staffController.getChefs);
router.post('/chefs', staffController.addChef);
router.put('/chefs/:id/toggle', staffController.toggleChefStatus);
router.delete('/chefs/:id', staffController.removeChef);

module.exports = router;