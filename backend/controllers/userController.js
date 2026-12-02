/**
 * userController.js - Profile updates for the authenticated user.
 * PATCH /api/users/:id — user can only update their own profile.
 */
const User = require('../models/User');

// ==================== PATCH /api/users/:id ====================
const updateProfile = async (req, res) => {
  try {
    // Security: a user can only update their own profile
    if (req.user.id !== req.params.id) {
      return res.status(403).json({ message: 'You can only update your own profile.' });
    }

    // Fields that are safe to update (never allow role or password via this endpoint)
    const allowed = ['name', 'phone', 'abha', 'dob', 'gender', 'bloodGroup', 'address', 'emergencyPhone', 'department', 'state'];
    const patch = {};
    allowed.forEach((key) => {
      if (req.body[key] !== undefined) patch[key] = req.body[key];
    });

    const user = await User.findByIdAndUpdate(
      req.params.id,
      { $set: patch },
      { new: true, runValidators: true }
    );

    if (!user) return res.status(404).json({ message: 'User not found.' });

    return res.json(user.toJSON()); // password stripped by toJSON transform
  } catch (err) {
    console.error('updateProfile error:', err);
    return res.status(500).json({ message: 'Server error updating profile.' });
  }
};

module.exports = { updateProfile };
