const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const { toggleBookmark, getBookmarks } = require('../controllers/bookmarkController');

router.post('/:id', protect, toggleBookmark);
router.get('/', protect, getBookmarks);

module.exports = router;
