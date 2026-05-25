const Question = require('../models/Question');
const Answer   = require('../models/Answer');

const createQuestion = async (req, res) => {
  try {
    const { title, description, department, tags } = req.body;
    if (!title || !description)
      return res.status(400).json({ message: 'title and description are required' });

    const question = await Question.create({ title, description, department, tags, user: req.user.id });
    console.log(`[QUESTION] Created: "${title}" by ${req.user.id}`);
    res.status(201).json({ message: 'Question created', question });
  } catch (err) {
    console.error('[CREATE QUESTION ERROR]', err.message);
    res.status(500).json({ message: 'Failed to create question', error: err.message });
  }
};

const getAllQuestions = async (req, res) => {
  try {
    const questions = await Question.find()
      .sort({ createdAt: -1 })
      .populate('user', 'name email role');
    res.json(questions);
  } catch (err) {
    console.error('[GET QUESTIONS ERROR]', err.message);
    res.status(500).json({ message: 'Failed to fetch questions', error: err.message });
  }
};

const getQuestionById = async (req, res) => {
  try {
    const question = await Question.findById(req.params.id).populate('user', 'name email role');
    if (!question)
      return res.status(404).json({ message: 'Question not found' });

    const answers = await Answer.find({ question: req.params.id })
      .sort({ createdAt: -1 })
      .populate('user', 'name email role');

    res.json({ question, answers });
  } catch (err) {
    console.error('[GET QUESTION ERROR]', err.message);
    res.status(500).json({ message: 'Failed to fetch question', error: err.message });
  }
};

module.exports = { createQuestion, getAllQuestions, getQuestionById };
