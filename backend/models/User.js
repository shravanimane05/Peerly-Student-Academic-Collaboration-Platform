const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name:     { type: String, required: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true },
  prn:      { type: String },
  phone:    { type: String },
  role:      { type: String, enum: ['student', 'tutor'], default: 'student' },
  department: { type: String },
  year:       { type: String },
  batch:      { type: String },
  bookmarks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Question' }],
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
