const Note = require('../models/Note');

const createNote = async (req, res) => {
  try {
    const { title, description, department } = req.body;

    if (!title)
      return res.status(400).json({ message: 'title is required' });

    if (!req.file)
      return res.status(400).json({ message: 'PDF file is required' });

    const fileUrl = `http://localhost:5000/uploads/${req.file.filename}`;

    const note = await Note.create({
      title, description, department,
      fileUrl,
      uploadedBy: req.user.id,
    });

    console.log(`[NOTE] Uploaded: "${title}" → ${req.file.filename}`);
    res.status(201).json({ message: 'Note uploaded successfully', note });
  } catch (err) {
    console.error('[CREATE NOTE ERROR]', err.message);
    res.status(500).json({ message: 'Failed to upload note', error: err.message });
  }
};

const getAllNotes = async (req, res) => {
  try {
    const notes = await Note.find()
      .sort({ createdAt: -1 })
      .populate('uploadedBy', 'name email role');
    res.json(notes);
  } catch (err) {
    console.error('[GET NOTES ERROR]', err.message);
    res.status(500).json({ message: 'Failed to fetch notes', error: err.message });
  }
};

const getNoteById = async (req, res) => {
  try {
    const note = await Note.findById(req.params.id).populate('uploadedBy', 'name email role');
    if (!note)
      return res.status(404).json({ message: 'Note not found' });
    res.json(note);
  } catch (err) {
    console.error('[GET NOTE ERROR]', err.message);
    res.status(500).json({ message: 'Failed to fetch note', error: err.message });
  }
};

module.exports = { createNote, getAllNotes, getNoteById };
