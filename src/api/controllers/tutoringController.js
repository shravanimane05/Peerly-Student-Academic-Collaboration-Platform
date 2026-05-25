import { tutoringRequests } from '../data/mockData.js';

export const createRequest = async (req, res) => {
  try {
    const request = {
      _id: Date.now().toString(),
      ...req.body,
      student: req.user,
      status: 'pending',
      createdAt: new Date()
    };
    tutoringRequests.push(request);
    res.status(201).send(request);
  } catch (e) {
    res.status(400).send(e);
  }
};

export const getRequests = async (req, res) => {
  try {
    const requests = tutoringRequests.filter(r => r.status === 'pending');
    res.send(requests.sort((a, b) => b.createdAt - a.createdAt));
  } catch (e) {
    res.status(500).send();
  }
};

export const assignTutor = async (req, res) => {
  try {
    const request = tutoringRequests.find(r => r._id === req.params.id);
    if (!request) return res.status(404).send();
    if (request.student._id === req.user._id) {
      return res.status(400).send({ error: 'You cannot tutor yourself' });
    }

    request.tutor = req.user;
    request.status = 'assigned';
    res.send(request);
  } catch (e) {
    res.status(400).send(e);
  }
};

export const completeSession = async (req, res) => {
  try {
    const request = tutoringRequests.find(r => r._id === req.params.id);
    if (!request) return res.status(404).send();
    if (request.student._id !== req.user._id) {
      return res.status(403).send({ error: 'Only student can mark session as completed' });
    }

    request.status = 'completed';
    res.send(request);
  } catch (e) {
    res.status(400).send(e);
  }
};

export const rateTutor = async (req, res) => {
  try {
    const request = tutoringRequests.find(r => r._id === req.params.id);
    if (!request || request.status !== 'completed') return res.status(400).send();
    if (request.student._id !== req.user._id) return res.status(403).send();

    request.rating = req.body.rating;
    request.review = req.body.review;
    res.send(request);
  } catch (e) {
    res.status(400).send(e);
  }
};
