const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const { addAnswer, getAnswers } = require('../controllers/answerController');

router.post('/:questionId', protect, addAnswer);
router.get('/:questionId', getAnswers);

module.exports = router;
