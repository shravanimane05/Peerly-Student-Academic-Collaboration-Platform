const TutorRequest = require('../models/TutorRequest');

const createRequest = async (req, res) => {
  try {
    const { subject, description } = req.body;
    if (!subject)
      return res.status(400).json({ message: 'subject is required' });

    const request = await TutorRequest.create({
      student: req.user.id,
      subject,
      description,
    });

    console.log(`[TUTOR REQUEST] Created by user: ${req.user.id}`);
    res.status(201).json({ message: 'Tutor request created', request });
  } catch (err) {
    console.error('[CREATE REQUEST ERROR]', err.message);
    res.status(500).json({ message: 'Failed to create request', error: err.message });
  }
};

const acceptRequest = async (req, res) => {
  try {
    const request = await TutorRequest.findById(req.params.id);

    if (!request)
      return res.status(404).json({ message: 'Request not found' });

    if (request.status !== 'pending')
      return res.status(400).json({ message: 'Request already accepted' });

    if (request.student.toString() === req.user.id)
      return res.status(403).json({ message: 'You cannot accept your own request' });

    request.status = 'accepted';
    request.tutor  = req.user.id;
    await request.save();

    const populated = await TutorRequest.findById(request._id)
      .populate('student', 'name email phone')
      .populate('tutor',   'name email phone');

    console.log(`[TUTOR ACCEPT] Request ${request._id} accepted by ${req.user.id}`);
    res.json({
      message: 'Tutor request accepted',
      tutor:   populated.tutor,
      student: populated.student,
    });
  } catch (err) {
    console.error('[ACCEPT REQUEST ERROR]', err.message);
    res.status(500).json({ message: 'Failed to accept request', error: err.message });
  }
};

const getRequestById = async (req, res) => {
  try {
    const request = await TutorRequest.findById(req.params.id)
      .populate('student', 'name email phone')
      .populate('tutor',   'name email phone');

    if (!request)
      return res.status(404).json({ message: 'Request not found' });

    const userId    = req.user.id;
    const isStudent = request.student._id.toString() === userId;
    const isTutor   = request.tutor && request.tutor._id.toString() === userId;

    if (!isStudent && !isTutor)
      return res.status(403).json({ message: 'Access denied' });

    res.json(request);
  } catch (err) {
    console.error('[GET REQUEST ERROR]', err.message);
    res.status(500).json({ message: 'Failed to get request', error: err.message });
  }
};

const getAllRequests = async (req, res) => {
  try {
    const requests = await TutorRequest.find()
      .sort({ createdAt: -1 })
      .populate('student', 'name email phone')
      .populate('tutor',   'name email phone');
    res.json(requests);
  } catch (err) {
    console.error('[GET ALL REQUESTS ERROR]', err.message);
    res.status(500).json({ message: 'Failed to fetch requests', error: err.message });
  }
};

module.exports = { createRequest, acceptRequest, getRequestById, getAllRequests };
