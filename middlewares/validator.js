module.exports = (req, res, next) => {
  
  if (!req.body.email || !req.body.password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }
  next();
};