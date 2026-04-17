const express = require('express');
const router = express.Router();
const { getVolunteers, getTasks, assignTask, updateTaskStatus, updateAvailability } = require('../controllers/volunteerController');
const { protect, adminOnly, volunteerOrAdmin } = require('../middlewares/authMiddleware');

router.get('/', protect, adminOnly, getVolunteers);
router.get('/tasks', protect, volunteerOrAdmin, getTasks);
router.post('/tasks', protect, adminOnly, assignTask);
router.put('/tasks/:id', protect, volunteerOrAdmin, updateTaskStatus);
router.put('/:id/availability', protect, volunteerOrAdmin, updateAvailability);

module.exports = router;
