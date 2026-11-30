/**
 * doctorController.js - OPD queue management for doctors.
 *
 * GET   /api/doctor/queue          — all queue entries sorted: active first, then by priority → createdAt
 * GET   /api/doctor/patients/:id   — single queue entry
 * PATCH /api/doctor/patients/:id   — update status, notes, diagnosis, summary fields
 */
const QueueEntry = require('../models/QueueEntry');
const History = require('../models/History');

// Priority sort weights — matches frontend PRIORITY_ORDER constant
const PRIORITY_ORDER = { emergency: 0, high: 1, routine: 2 };

// Sort: active (waiting / in-consultation) before completed, then by priority, then oldest arrival first
const sortQueue = (entries) =>
  [...entries].sort((a, b) => {
    const aDone = a.status === 'completed';
    const bDone = b.status === 'completed';
    if (aDone !== bDone) return aDone ? 1 : -1;
    const pDiff = (PRIORITY_ORDER[a.priority] ?? 2) - (PRIORITY_ORDER[b.priority] ?? 2);
    if (pDiff !== 0) return pDiff;
    return new Date(a.createdAt) - new Date(b.createdAt);
  });

// ==================== GET /api/doctor/queue ====================
const getQueue = async (req, res) => {
  try {
    // Get the logged-in doctor's current state from the DB (always fresh)
    const User = require('../models/User');
    const doctor = await User.findById(req.user.id).select('state');
    const doctorState = doctor?.state?.trim();

    // Build filter:
    // - If doctor has set a state: show patients whose patientState matches OR is empty/unset
    //   (empty = patient hasn't set their state yet — still show them so no one gets lost)
    // - If doctor has NOT set a state: show all patients
    const filter = doctorState
      ? { $or: [{ patientState: doctorState }, { patientState: '' }, { patientState: { $exists: false } }] }
      : {};

    const entries = await QueueEntry.find(filter);
    return res.json(sortQueue(entries).map((e) => e.toJSON()));
  } catch (err) {
    console.error('getQueue error:', err);
    return res.status(500).json({ message: 'Server error fetching queue.' });
  }
};

// ==================== GET /api/doctor/patients/:id ====================
const getPatient = async (req, res) => {
  try {
    const entry = await QueueEntry.findById(req.params.id);
    if (!entry) {
      return res.status(404).json({ message: 'This patient was not found. They may have been removed from the queue.' });
    }
    return res.json(entry.toJSON());
  } catch (err) {
    console.error('getPatient error:', err);
    return res.status(500).json({ message: 'Server error fetching patient.' });
  }
};

// ==================== PATCH /api/doctor/patients/:id ====================
const updatePatient = async (req, res) => {
  try {
    const changes = req.body;

    // Build the update object — only allow safe fields
    const allowed = [
      'status', 'doctorName', 'diagnosis', 'notes', 'summary',
      'pushed', 'redFlags', 'abnormalLabs', 'interactions',
    ];
    const update = {};
    allowed.forEach((key) => {
      if (changes[key] !== undefined) update[key] = changes[key];
    });

    // Automatically set timestamps based on status transitions
    if (changes.status === 'completed') {
      update.completedAt = new Date();
    }
    if (changes.pushed) {
      update.pushedAt = new Date();
    }

    const entry = await QueueEntry.findByIdAndUpdate(
      req.params.id,
      { $set: update },
      { new: true }
    );

    if (!entry) return res.status(404).json({ message: 'Queue entry not found.' });

    // If the consultation was just completed and pushed, create a History record
    if (changes.status === 'completed' && changes.pushed && entry.userId) {
      await History.create({
        userId: entry.userId,
        date: new Date().toISOString().slice(0, 10),
        title: entry.department || 'OPD',
        doctor: req.user?.name || 'Consulting doctor',
        diagnosis: changes.diagnosis || entry.summary?.chiefComplaint || '',
        notes: changes.notes || 'Consultation completed.',
      });
    }

    return res.json(entry.toJSON());
  } catch (err) {
    console.error('updatePatient error:', err);
    return res.status(500).json({ message: 'Server error updating patient.' });
  }
};

// ==================== PATCH /api/doctor/me/state ====================
// Doctor sets (or clears) their current active clinic state
const setDoctorState = async (req, res) => {
  try {
    const { state } = req.body;
    const User = require('../models/User');
    const doctor = await User.findByIdAndUpdate(
      req.user.id,
      { $set: { state: state?.trim() || '' } },
      { new: true }
    );
    if (!doctor) return res.status(404).json({ message: 'Doctor not found.' });
    return res.json({ ok: true, state: doctor.state });
  } catch (err) {
    console.error('setDoctorState error:', err);
    return res.status(500).json({ message: 'Server error updating state.' });
  }
};

module.exports = { getQueue, getPatient, updatePatient, setDoctorState };
