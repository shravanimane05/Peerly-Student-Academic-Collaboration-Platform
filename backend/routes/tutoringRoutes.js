const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const { createRequest, acceptRequest, getRequestById, getAllRequests } = require('../controllers/tutoringController');

router.post('/', protect, createRequest);
router.get('/', protect, getAllRequests);
router.put('/accept/:id', protect, acceptRequest);
router.get('/:id', protect, getRequestById);

module.exports = router;
