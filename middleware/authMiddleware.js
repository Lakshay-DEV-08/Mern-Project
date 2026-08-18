import jwt from 'jsonwebtoken';
import User from '../models/userModel.js';

const getAccessSecret = () =>
  process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || 'mern_ecom_jwt_secret_key_2026_secure';

export const protect = async (req, res, next) => {
  let token;

  // 1. Check Authorization Header (Bearer token)
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  // 2. Fallback to accessToken cookie
  else if (req.cookies && req.cookies.accessToken) {
    token = req.cookies.accessToken;
  }

  if (token) {
    try {
      const decoded = jwt.verify(token, getAccessSecret());
      const userId = decoded.userId || decoded.id || decoded._id;

      if (!userId) {
        return res.status(401).json({ message: 'Not authorized, invalid token payload' });
      }

      req.user = await User.findById(userId).select('-password');

      if (!req.user) {
        return res.status(401).json({ message: 'User not found' });
      }

      next();
    } catch (error) {
      console.error('Token verification error:', error.message);
      return res.status(401).json({ message: 'Not authorized, token failed' });
    }
  } else {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }
};

export const protectRoute = protect;

// Admin Middleware
export const admin = (req, res, next) => {
  const isAdminUser = Boolean(
    req.user && (
      req.user.isAdmin === true ||
      req.user.role === 'admin' ||
      (typeof req.user.isAdminUser === 'function' && req.user.isAdminUser())
    )
  );

  if (isAdminUser) {
    next();
  } else {
    res.status(403).json({ message: 'Not authorized as an admin' });
  }
};