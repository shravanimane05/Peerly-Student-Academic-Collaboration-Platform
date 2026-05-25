import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  college: { type: String },
  reputation: { type: Number, default: 0 },
  badges: [{ type: String }],
  streak: { type: Number, default: 0 },
  lastActive: { type: Date, default: Date.now },
  profilePicture: { type: String },
  bio: { type: String },
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
export default User;
