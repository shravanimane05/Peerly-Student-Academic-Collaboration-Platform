import mongoose from 'mongoose';

const questionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject: { type: String, required: true },
  tags: [{ type: String }],
  course: { type: String },
  resolved: { type: Boolean, default: false },
  acceptedAnswer: { type: mongoose.Schema.Types.ObjectId, ref: 'Answer' },
  upvotes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
}, { timestamps: true });

const Question = mongoose.model('Question', questionSchema);
export default Question;
