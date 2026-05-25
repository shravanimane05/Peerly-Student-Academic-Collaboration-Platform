const express  = require('express');
const router   = express.Router();
const protect  = require('../middleware/authMiddleware');
const upload   = require('../config/upload');
const { createNote, getAllNotes, getNoteById } = require('../controllers/noteController');

// Multer error handler wrapper
const uploadPDF = (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) {
      return res.status(400).json({ message: err.message });
    }
    next();
  });
};

router.post('/', protect, uploadPDF, createNote);
router.get('/',     getAllNotes);
router.get('/:id',  getNoteById);

module.exports = router;
