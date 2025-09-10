const jwt = require('jsonwebtoken');
const { hashPassword, comparePassword } = require('../utils/hashing');
const User = require('../models/usersModel');

exports.register = async (req, res) => {
  try {
    const { username, email, password, role } = req.body;
    const hashed = await hashPassword(password);
    const id = await User.createUser(username, email, hashed, role || 'user');
    res.json({ message: 'User registered', userId: id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findUserByEmail(email);
    if (!user) return res.status(400).json({ error: 'User not found' });
    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) return res.status(400).json({ error: 'Invalid password' });
    const token = jwt.sign({ id: user.id, role: user.role }, process.env.TOKEN_SECRET, { expiresIn: '1d' });
    res.json({ message: 'Login successful', token });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


