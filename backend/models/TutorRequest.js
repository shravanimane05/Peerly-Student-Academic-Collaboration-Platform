const mongoose = require('mongoose');

const tutorRequestSchema = new mongoose.Schema({
  student:     { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tutor:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  subject:     { type: String, required: true },
  description: { type: String },
  status:      { type: String, enum: ['pending', 'accepted'], default: 'pending' },
  createdAt:   { type: Date, default: Date.now },
});

module.exports = mongoose.model('TutorRequest', tutorRequestSchema);
