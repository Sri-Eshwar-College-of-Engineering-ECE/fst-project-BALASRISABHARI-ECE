const express = require('express');
const router = express.Router();
const { register, login, getMe, updateMe, getAllUsers } = require('../controllers/authController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/me', protect, updateMe);
router.get('/users', protect, adminOnly, getAllUsers);

module.exports = router;
