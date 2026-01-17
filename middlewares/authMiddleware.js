const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

// Authenticate User
const protect = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1] || '';

  if (!token) return res.status(401).json({ message: 'Unauthorized, token missing!' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your_jwt_secret_key');
    req.user = await User.findByPk(decoded.id);
    next();
  } catch (err) {
    res.status(401).json({ message: 'Unauthorized, invalid token.' });
  }
};

// Check for Admin Role
const admin = (req, res, next) => {
  if (req.user?.role !== 'admin') {
    return res.status(403).json({ message: 'Access restricted to admins only!' });
  }
  next();
};

module.exports = { protect, admin };
