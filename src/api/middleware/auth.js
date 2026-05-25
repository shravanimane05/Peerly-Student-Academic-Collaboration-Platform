import { users } from '../data/mockData.js';

const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    // In mock mode, we use the user ID as the token
    let user = users.find(u => u._id === token);
    
    // If no user found by token, default to the first mock user for testing convenience
    // This ensures the app doesn't break if someone is "logged in" with an old token
    if (!user) {
      user = users[0];
    }
    
    req.user = user;
    req.token = token;
    next();
  } catch (e) {
    res.status(401).send({ error: 'Please authenticate.' });
  }
};

export default auth;
