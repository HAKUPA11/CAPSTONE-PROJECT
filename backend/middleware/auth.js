/**
 * auth.js - JWT verification middleware.
 * Reads the Authorization: Bearer <token> header, verifies the JWT,
 * and attaches the decoded payload as req.user so downstream handlers can use it.
 */
const jwt = require('jsonwebtoken');

const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  // Expect "Bearer <token>"
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Not authorised — no token provided.' });
  }

  const token = authHeader.split(' ')[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role, name, ... }
    next();
  } catch {
    return res.status(401).json({ message: 'Not authorised — token is invalid or expired.' });
  }
};

module.exports = { protect };
