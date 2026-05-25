import mongoose from 'mongoose';

const tutoringRequestSchema = new mongoose.Schema({
  subject: { type: String, required: true },
  topic: { type: String, required: true },
  description: { type: String, required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tutor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  preferredTime: { type: String },
  mode: { type: String, enum: ['online', 'offline'], default: 'online' },
  status: { type: String, enum: ['pending', 'assigned', 'completed'], default: 'pending' },
  rating: { type: Number, min: 1, max: 5 },
  review: { type: String },
}, { timestamps: true });

const TutoringRequest = mongoose.model('TutoringRequest', tutoringRequestSchema);
export default TutoringRequest;
