const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  title:       { type: String, required: true },
  description: { type: String, required: true },
  department: { type: String },
  tags:        [String],
  user:        { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  resolved:    { type: Boolean, default: false },
  createdAt:   { type: Date, default: Date.now },
});

module.exports = mongoose.model('Question', questionSchema);
