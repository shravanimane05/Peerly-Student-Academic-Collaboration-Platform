import { notes } from '../data/mockData.js';

export const uploadNote = async (req, res) => {
  try {
    const note = {
      _id: Date.now().toString(),
      ...req.body,
      author: req.user,
      ratings: [],
      comments: [],
      createdAt: new Date()
    };
    notes.push(note);
    res.status(201).send(note);
  } catch (e) {
    res.status(400).send(e);
  }
};

export const getNotes = async (req, res) => {
  try {
    const { subject, course } = req.query;
    let filtered = notes.filter(n => n.visibility === 'public');
    if (subject) filtered = filtered.filter(n => n.subject === subject);
    if (course) filtered = filtered.filter(n => n.course === course);
    
    res.send(filtered.sort((a, b) => b.createdAt - a.createdAt));
  } catch (e) {
    res.status(500).send();
  }
};

export const getNote = async (req, res) => {
  try {
    const note = notes.find(n => n._id === req.params.id);
    if (!note) return res.status(404).send();
    res.send(note);
  } catch (e) {
    res.status(500).send();
  }
};

export const rateNote = async (req, res) => {
  try {
    const note = notes.find(n => n._id === req.params.id);
    if (!note) return res.status(404).send();

    const ratingIndex = note.ratings.findIndex(r => r.user === req.user._id);
    if (ratingIndex !== -1) {
      note.ratings[ratingIndex].rating = req.body.rating;
    } else {
      note.ratings.push({ user: req.user._id, rating: req.body.rating });
    }
    res.send(note);
  } catch (e) {
    res.status(400).send(e);
  }
};

export const addComment = async (req, res) => {
  try {
    const note = notes.find(n => n._id === req.params.id);
    if (!note) return res.status(404).send();

    note.comments.push({ user: req.user, text: req.body.text, createdAt: new Date() });
    res.send(note);
  } catch (e) {
    res.status(400).send(e);
  }
};
