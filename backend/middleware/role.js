/**
 * role.js - Role-based access control middleware factory.
 * Usage: requireRole('admin') or requireRole('doctor', 'admin')
 * Must be placed AFTER the `protect` middleware so req.user is populated.
 */
const requireRole = (...roles) => (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Not authorised.' });
  }
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({
      message: `Access denied. Only ${roles.join(' or ')} accounts can perform this action.`,
    });
  }
  next();
};

module.exports = { requireRole };
