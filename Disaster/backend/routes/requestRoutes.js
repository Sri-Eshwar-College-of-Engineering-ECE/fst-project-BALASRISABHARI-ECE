const express = require('express');
const router = express.Router();
const { getRequests, getRequestById, createRequest, updateRequestStatus, deleteRequest } = require('../controllers/requestController');
const { protect, adminOnly } = require('../middlewares/authMiddleware');

router.get('/', protect, getRequests);
router.get('/:id', protect, getRequestById);
router.post('/', protect, createRequest);
router.put('/:id/status', protect, adminOnly, updateRequestStatus);
router.delete('/:id', protect, adminOnly, deleteRequest);

module.exports = router;
