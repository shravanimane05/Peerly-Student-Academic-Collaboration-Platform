const Answer   = require('../models/Answer');
const Question = require('../models/Question');

const addAnswer = async (req, res) => {
  try {
    const { content } = req.body;
    if (!content)
      return res.status(400).json({ message: 'content is required' });

    const question = await Question.findById(req.params.questionId);
    if (!question)
      return res.status(404).json({ message: 'Question not found' });

    const answer = await Answer.create({ content, user: req.user.id, question: req.params.questionId });
    const populated = await answer.populate('user', 'name email role');

    console.log(`[ANSWER] Added to question ${req.params.questionId} by ${req.user.id}`);
    res.status(201).json({ message: 'Answer added', answer: populated });
  } catch (err) {
    console.error('[ADD ANSWER ERROR]', err.message);
    res.status(500).json({ message: 'Failed to add answer', error: err.message });
  }
};

const getAnswers = async (req, res) => {
  try {
    const answers = await Answer.find({ question: req.params.questionId })
      .sort({ createdAt: -1 })
      .populate('user', 'name email role');
    res.json(answers);
  } catch (err) {
    console.error('[GET ANSWERS ERROR]', err.message);
    res.status(500).json({ message: 'Failed to fetch answers', error: err.message });
  }
};

module.exports = { addAnswer, getAnswers };
