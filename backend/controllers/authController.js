/**
 * authController.js - Login, patient registration, OTP request, and password reset.
 *
 * POST /api/auth/login    — any role; find by email or phone, verify bcrypt, return JWT
 * POST /api/auth/register — patient self-registration only
 * POST /api/auth/otp      — verify account exists, store a 6-digit OTP in memory (dev: log to console)
 * POST /api/auth/reset    — verify OTP, update password
 */
const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ---- JWT helper ----
const signToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role, name: user.name },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

// Build the { user, token } session object the frontend stores in localStorage
const buildSession = (user) => ({
  token: signToken(user),
  user: user.toJSON(), // password stripped by toJSON transform
});

// ---- In-memory OTP store (simple dev approach; replace with Redis/email in prod) ----
// Map<identifier_lowercase -> { otp, expiresAt }>
const otpStore = new Map();

// ==================== POST /api/auth/login ====================
const login = async (req, res) => {
  try {
    const { identifier, password, role } = req.body;

    if (!identifier || !password || !role) {
      return res.status(400).json({ message: 'identifier, password and role are required.' });
    }

    const id = identifier.trim().toLowerCase();
    const digits = id.replace(/\D/g, '');

    // Find by email OR phone OR ABHA, filtered by role
    const user = await User.findOne({
      role,
      $or: [
        { email: id },
        ...(digits ? [{ phone: digits }, { abha: { $regex: digits } }] : []),
      ],
    });

    if (!user) {
      return res.status(401).json({ message: 'Incorrect ID or password. Please check and try again.' });
    }

    const match = await user.matchPassword(password);
    if (!match) {
      return res.status(401).json({ message: 'Incorrect ID or password. Please check and try again.' });
    }

    if (user.active === false) {
      return res.status(403).json({ message: 'This account has been deactivated. Please contact the hospital administrator.' });
    }

    return res.json(buildSession(user));
  } catch (err) {
    console.error('login error:', err);
    return res.status(500).json({ message: 'Server error during login.' });
  }
};

// ==================== POST /api/auth/register (patient only) ====================
const register = async (req, res) => {
  try {
    const { name, phone, abha, password, dob, gender, state } = req.body;

    if (!name || !phone || !password) {
      return res.status(400).json({ message: 'name, phone and password are required.' });
    }

    const digits = phone.replace(/\D/g, '');
    const existing = await User.findOne({ phone: digits });
    if (existing) {
      return res.status(409).json({ message: 'This mobile number is already registered. Please log in.' });
    }

    const user = await User.create({
      role: 'patient',
      name: name.trim(),
      phone: digits,
      abha: abha ?? '',
      password,       // hashed by pre-save hook
      dob: dob ?? '',
      gender: gender ?? '',
      state: state?.trim() ?? '',
      bloodGroup: '',
      address: '',
      emergencyPhone: '',
    });

    return res.status(201).json(buildSession(user));
  } catch (err) {
    console.error('register error:', err);
    return res.status(500).json({ message: 'Server error during registration.' });
  }
};

// ==================== POST /api/auth/otp ====================
const requestOtp = async (req, res) => {
  try {
    const { identifier } = req.body;
    if (!identifier) return res.status(400).json({ message: 'identifier is required.' });

    const id = identifier.trim().toLowerCase();
    const digits = id.replace(/\D/g, '');

    const user = await User.findOne({
      $or: [{ email: id }, ...(digits ? [{ phone: digits }] : [])],
    });

    if (!user) {
      return res.status(404).json({ message: 'We could not find an account with that number or email.' });
    }

    // Generate 6-digit OTP, store with 10-minute expiry
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    otpStore.set(id, { otp, expiresAt: Date.now() + 10 * 60 * 1000 });

    // In a real deployment: send via SMS / email here
    console.log(`🔑  OTP for ${id}: ${otp}`);

    return res.json({ sent: true, hint: `Demo — OTP logged to server console: ${otp}` });
  } catch (err) {
    console.error('requestOtp error:', err);
    return res.status(500).json({ message: 'Server error sending OTP.' });
  }
};

// ==================== POST /api/auth/reset ====================
const resetPassword = async (req, res) => {
  try {
    const { identifier, otp, password } = req.body;
    if (!identifier || !otp || !password) {
      return res.status(400).json({ message: 'identifier, otp and password are required.' });
    }

    const id = identifier.trim().toLowerCase();
    const digits = id.replace(/\D/g, '');

    const stored = otpStore.get(id);
    if (!stored || stored.otp !== otp || Date.now() > stored.expiresAt) {
      return res.status(400).json({ message: 'That code is not correct or has expired. Please try again.' });
    }

    const user = await User.findOne({
      $or: [{ email: id }, ...(digits ? [{ phone: digits }] : [])],
    });

    if (!user) return res.status(404).json({ message: 'User not found.' });

    user.password = password; // pre-save hook will re-hash
    await user.save();
    otpStore.delete(id); // consume OTP

    return res.json({ ok: true });
  } catch (err) {
    console.error('resetPassword error:', err);
    return res.status(500).json({ message: 'Server error resetting password.' });
  }
};

module.exports = { login, register, requestOtp, resetPassword };
