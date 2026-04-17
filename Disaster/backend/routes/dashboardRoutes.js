const express = require('express');
const router = express.Router();
const { getStats, getMyStats } = require('../controllers/dashboardController');
const { protect, adminOnly, volunteerOrAdmin } = require('../middlewares/authMiddleware');

router.get('/stats', protect, volunteerOrAdmin, getStats);
router.get('/my-stats', protect, getMyStats);

module.exports = router;
