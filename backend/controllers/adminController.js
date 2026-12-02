/**
 * adminController.js - Doctor account management. All actions require admin role.
 *
 * GET  /api/admin/doctors              — list all doctor accounts
 * POST /api/admin/doctors              — create a new doctor with a generated temp password
 * PATCH /api/admin/doctors/:id         — toggle active status
 * POST /api/admin/doctors/:id/reset-password — generate and assign a new temp password
 */
const User = require('../models/User');

// ---- Generate a random temporary password like "Mk@a1b2c345" (same pattern as the frontend mock) ----
const tempPassword = () =>
  `Mk@${Math.random().toString(36).slice(2, 8)}${Math.floor(10 + Math.random() * 89)}`;

// ==================== GET /api/admin/doctors ====================
const listDoctors = async (req, res) => {
  try {
    const doctors = await User.find({ role: 'doctor' }).sort({ createdAt: -1 });
    return res.json(doctors.map((d) => d.toJSON())); // passwords stripped
  } catch (err) {
    console.error('listDoctors error:', err);
    return res.status(500).json({ message: 'Server error fetching doctors.' });
  }
};

// ==================== POST /api/admin/doctors ====================
const createDoctor = async (req, res) => {
  try {
    const { name, email, phone, department, registrationNo } = req.body;

    if (!name || !email || !department || !registrationNo) {
      return res.status(400).json({ message: 'name, email, department, and registrationNo are required.' });
    }

    const emailLower = email.trim().toLowerCase();

    // Duplicate checks
    if (await User.findOne({ email: emailLower })) {
      return res.status(409).json({ message: 'A doctor with this email already exists.' });
    }
    if (await User.findOne({ registrationNo: registrationNo.trim() })) {
      return res.status(409).json({ message: 'This registration number is already in use.' });
    }

    const password = tempPassword();

    // Auto-prefix "Dr." if not already present
    const doctorName = name.trim().startsWith('Dr') ? name.trim() : `Dr. ${name.trim()}`;

    const doctor = await User.create({
      role: 'doctor',
      name: doctorName,
      email: emailLower,
      phone: phone ? phone.replace(/\D/g, '') : undefined,
      department,
      registrationNo: registrationNo.trim(),
      password, // pre-save hook hashes it
      active: true,
      createdBy: req.user.id,
    });

    // Return the temp password in plain text so the admin can share it once
    return res.status(201).json({ doctor: doctor.toJSON(), tempPassword: password });
  } catch (err) {
    console.error('createDoctor error:', err);
    return res.status(500).json({ message: 'Server error creating doctor.' });
  }
};

// ==================== PATCH /api/admin/doctors/:id ====================
const setDoctorActive = async (req, res) => {
  try {
    const { active } = req.body;
    if (typeof active !== 'boolean') {
      return res.status(400).json({ message: '`active` must be a boolean.' });
    }

    const doctor = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'doctor' },
      { $set: { active } },
      { new: true }
    );

    if (!doctor) return res.status(404).json({ message: 'Doctor not found.' });

    return res.json({ ok: true, doctor: doctor.toJSON() });
  } catch (err) {
    console.error('setDoctorActive error:', err);
    return res.status(500).json({ message: 'Server error updating doctor status.' });
  }
};

// ==================== POST /api/admin/doctors/:id/reset-password ====================
const resetDoctorPassword = async (req, res) => {
  try {
    const doctor = await User.findOne({ _id: req.params.id, role: 'doctor' });
    if (!doctor) return res.status(404).json({ message: 'Doctor not found.' });

    const password = tempPassword();
    doctor.password = password; // pre-save hook re-hashes
    await doctor.save();

    return res.json({ tempPassword: password });
  } catch (err) {
    console.error('resetDoctorPassword error:', err);
    return res.status(500).json({ message: 'Server error resetting doctor password.' });
  }
};

module.exports = { listDoctors, createDoctor, setDoctorActive, resetDoctorPassword };
