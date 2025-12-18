import jwt from 'jsonwebtoken';
import { query } from '../db/index.js';

// JWT authentication middleware for protected routes
export const protect = async (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Not authorized, token missing' });
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const rows = await query('SELECT id, name, email, role FROM Users WHERE id = ?', [decoded.id]);
    const user = rows && rows[0];
    if (!user) return res.status(401).json({ message: 'User not found' });
    req.user = user;
    next();
  } catch {
    res.status(401).json({ message: 'Token is not valid' });
  }
};

// Role-based authorization middleware for admin routes
export const admin = (req, res, next) => {
  if (req.user?.role === 'admin') return next();
  res.status(403).json({ message: 'Admin only' });
};
