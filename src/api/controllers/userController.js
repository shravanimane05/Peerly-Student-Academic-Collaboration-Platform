import { users } from '../data/mockData.js';

export const register = async (req, res) => {
  try {
    const { username, email, password, college } = req.body;
    const user = { 
      _id: Date.now().toString(), 
      username, 
      email, 
      password, 
      college,
      reputation: 0,
      badges: [],
      streak: 1,
      lastActive: new Date(),
      bio: ''
    };
    users.push(user);
    res.status(201).send({ user, token: user._id });
  } catch (e) {
    res.status(400).send(e);
  }
};

export const login = async (req, res) => {
  try {
    const user = users.find(u => u.email === req.body.email);
    if (!user) {
      throw new Error('Unable to login');
    }
    // In mock mode, we skip real password verification
    res.send({ user, token: user._id });
  } catch (e) {
    res.status(400).send({ error: e.message });
  }
};

export const getProfile = async (req, res) => {
  res.send(req.user);
};

export const updateProfile = async (req, res) => {
  try {
    const user = users.find(u => u._id === req.user._id);
    if (!user) return res.status(404).send();
    
    Object.assign(user, req.body);
    res.send(user);
  } catch (e) {
    res.status(400).send(e);
  }
};

export const getLeaderboard = async (req, res) => {
  res.send(users.sort((a, b) => b.reputation - a.reputation).slice(0, 10));
};
