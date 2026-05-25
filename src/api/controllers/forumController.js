import { questions, answers } from '../data/mockData.js';

export const createQuestion = async (req, res) => {
  try {
    const question = {
      _id: Date.now().toString(),
      ...req.body,
      author: req.user,
      resolved: false,
      upvotes: [],
      createdAt: new Date()
    };
    questions.push(question);
    res.status(201).send(question);
  } catch (e) {
    res.status(400).send(e);
  }
};

export const getQuestions = async (req, res) => {
  try {
    const { subject, tag, resolved } = req.query;
    let filtered = [...questions];
    if (subject) filtered = filtered.filter(q => q.subject === subject);
    if (tag) filtered = filtered.filter(q => q.tags.includes(tag));
    if (resolved !== undefined) filtered = filtered.filter(q => q.resolved === (resolved === 'true'));
    
    res.send(filtered.sort((a, b) => b.createdAt - a.createdAt));
  } catch (e) {
    res.status(500).send();
  }
};

export const getQuestion = async (req, res) => {
  try {
    const question = questions.find(q => q._id === req.params.id);
    if (!question) return res.status(404).send();
    const questionAnswers = answers.filter(a => a.question === question._id);
    res.send({ question, answers: questionAnswers });
  } catch (e) {
    res.status(500).send();
  }
};

export const createAnswer = async (req, res) => {
  try {
    const answer = {
      _id: Date.now().toString(),
      ...req.body,
      question: req.params.id,
      author: req.user,
      upvotes: [],
      isAccepted: false,
      createdAt: new Date()
    };
    answers.push(answer);
    res.status(201).send(answer);
  } catch (e) {
    res.status(400).send(e);
  }
};

export const upvoteQuestion = async (req, res) => {
  try {
    const question = questions.find(q => q._id === req.params.id);
    if (!question) return res.status(404).send();
    
    const index = question.upvotes.indexOf(req.user._id);
    if (index === -1) {
      question.upvotes.push(req.user._id);
    } else {
      question.upvotes.splice(index, 1);
    }
    res.send(question);
  } catch (e) {
    res.status(400).send(e);
  }
};

export const replyToAnswer = async (req, res) => {
  try {
    const answer = answers.find(a => a._id === req.params.answerId);
    if (!answer) return res.status(404).send();
    if (!answer.replies) answer.replies = [];
    const reply = {
      _id: Date.now().toString(),
      content: req.body.content,
      author: req.user,
      createdAt: new Date()
    };
    answer.replies.push(reply);
    res.status(201).send(reply);
  } catch (e) {
    res.status(400).send(e);
  }
};

export const acceptAnswer = async (req, res) => {
  try {
    const answer = answers.find(a => a._id === req.params.answerId);
    if (!answer) return res.status(404).send();
    
    const question = questions.find(q => q._id === answer.question);
    if (question.author._id !== req.user._id) {
      return res.status(403).send({ error: 'Only question author can accept answer' });
    }
    
    answer.isAccepted = true;
    question.resolved = true;
    question.acceptedAnswer = answer._id;
    
    res.send({ question, answer });
  } catch (e) {
    res.status(400).send(e);
  }
};
