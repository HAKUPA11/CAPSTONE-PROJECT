/**
 * patientController.js - Patient triage submission and visit history.
 *
 * POST /api/patients/:id/submit  — save AI-generated summary to the OPD queue
 * GET  /api/patients/:id/history — return past visit History records + completed QueueEntries
 */
const QueueEntry = require('../models/QueueEntry');
const History = require('../models/History');
const User = require('../models/User');

// Priority sort weights — matches frontend PRIORITY_ORDER constant
const PRIORITY_ORDER = { emergency: 0, high: 1, routine: 2 };

// ==================== POST /api/patients/:id/submit ====================
const submitSummary = async (req, res) => {
  try {
    // A patient can only submit for themselves
    if (req.user.id !== req.params.id) {
      return res.status(403).json({ message: 'You can only submit your own triage.' });
    }

    const { summary, documents, ayush } = req.body;
    if (!summary) return res.status(400).json({ message: '`summary` is required.' });

    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: 'Patient not found.' });

    // Remove any existing "waiting" entry for this patient (re-submission)
    await QueueEntry.deleteMany({ userId: req.params.id, status: 'waiting' });

    // Count active queue entries to build the sequential token number
    const queueCount = await QueueEntry.countDocuments({});
    const number = 100 + queueCount + 1;

    const flags = summary.redFlags ?? [];
    const emergency = flags.length > 0;

    const entry = await QueueEntry.create({
      userId: user._id,
      name: user.name,
      age: user.dob ? calcAge(user.dob) : '—',
      gender: user.gender || '—',
      abha: user.abha || '',
      patientState: user.state || '', // used to route to the correct doctor's queue
      department: ayush ? 'Kayachikitsa (AYUSH)' : 'General Medicine',
      token: `${emergency ? 'E' : 'A'}-${number}`,
      priority: emergency ? 'emergency' : 'routine',
      status: 'waiting',
      createdAt: new Date(),
      redFlags: flags,
      summary,
      documents: documents || [],
      abnormalLabs: summary.abnormalLabs ?? [],
      interactions: summary.interactions ?? [],
    });

    // Return the shape the frontend expects: { id, token, createdAt }
    return res.status(201).json({
      id: entry._id,
      token: entry.token,
      at: entry.createdAt,
    });
  } catch (err) {
    console.error('submitSummary error:', err);
    return res.status(500).json({ message: 'Server error submitting triage.' });
  }
};

// ==================== GET /api/patients/:id/history ====================
const getHistory = async (req, res) => {
  try {
    // A patient can only view their own history
    if (req.user.id !== req.params.id && req.user.role !== 'doctor' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied.' });
    }

    // Static past records
    const past = await History.find({ userId: req.params.id }).sort({ date: -1 });

    // Completed queue entries that haven't been pushed to History yet
    const done = await QueueEntry.find({
      userId: req.params.id,
      status: 'completed',
    });

    const doneFormatted = done.map((r) => ({
      id: r._id,
      date: r.completedAt ?? r.createdAt,
      title: r.department,
      doctor: r.doctorName ?? 'Consulting doctor',
      diagnosis: r.diagnosis || r.summary?.chiefComplaint,
      notes: r.notes || 'Consultation completed.',
    }));

    // Merge and sort newest first
    const all = [...doneFormatted, ...past.map((h) => h.toJSON())].sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );

    return res.json(all);
  } catch (err) {
    console.error('getHistory error:', err);
    return res.status(500).json({ message: 'Server error fetching history.' });
  }
};

// ---- Age calculation helper (same logic as frontend calcAge) ----
function calcAge(dob) {
  if (!dob) return null;
  const b = new Date(dob);
  const now = new Date();
  let age = now.getFullYear() - b.getFullYear();
  const m = now.getMonth() - b.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < b.getDate())) age -= 1;
  return age;
}

module.exports = { submitSummary, getHistory };
