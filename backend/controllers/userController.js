const bcrypt = require('bcryptjs');
const jwt    = require('jsonwebtoken');
const User   = require('../models/User');

const registerUser = async (req, res) => {
  try {
    const { name, email, password, prn, phone } = req.body;

    if (!name || !email || !password)
      return res.status(400).json({ message: 'name, email and password are required' });

    const exists = await User.findOne({ email });
    if (exists)
      return res.status(409).json({ message: 'Email already registered' });

    const hashed = await bcrypt.hash(password, 10);
    const user   = await User.create({ name, email, password: hashed, prn, phone, role: 'student' });

    console.log(`[REGISTER] New user: ${user.email}`);
    res.status(201).json({
      message: 'User registered successfully',
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    console.error('[REGISTER ERROR]', err.message);
    res.status(500).json({ message: 'Registration failed', error: err.message });
  }
};

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: 'email and password are required' });

    const user = await User.findOne({ email });
    if (!user)
      return res.status(401).json({ message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(401).json({ message: 'Invalid credentials' });

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    console.log(`[LOGIN] User logged in: ${user.email}`);
    res.json({
      message: 'Login successful',
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });
  } catch (err) {
    console.error('[LOGIN ERROR]', err.message);
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
};

const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    console.error('[GET PROFILE ERROR]', err.message);
    res.status(500).json({ message: 'Failed to fetch profile', error: err.message });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { name, phone, prn, department, year, batch } = req.body;

    if (phone && !/^\d{10}$/.test(phone))
      return res.status(400).json({ message: 'Phone must be exactly 10 digits' });

    const user = await User.findByIdAndUpdate(
      req.user.id,
      {
        ...(name       && { name }),
        ...(phone      && { phone }),
        ...(prn        && { prn }),
        ...(department && { department }),
        ...(year       && { year }),
        ...(batch      && { batch }),
      },
      { new: true, select: '-password' }
    );

    if (!user) return res.status(404).json({ message: 'User not found' });
    console.log(`[PROFILE UPDATE] ${user.email}`);
    res.json({ message: 'Profile updated', user });
  } catch (err) {
    console.error('[PROFILE UPDATE ERROR]', err.message);
    res.status(500).json({ message: 'Profile update failed', error: err.message });
  }
};

module.exports = { registerUser, loginUser, getProfile, updateProfile };
