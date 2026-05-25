const express = require('express');
const router = express.Router();
const protect = require('../middleware/authMiddleware');
const { createQuestion, getAllQuestions, getQuestionById } = require('../controllers/questionController');

router.post('/', protect, createQuestion);
router.get('/', getAllQuestions);
router.get('/:id', getQuestionById);

module.exports = router;
