/**
 * History.js - Completed past visit records for a patient.
 * Populated when a doctor marks a consultation as "completed" and pushes to history,
 * or seeded from the frontend SEED_HISTORY structure.
 *
 * Real endpoint: GET /api/patients/:id/history  returns these merged with done QueueEntries.
 */
const mongoose = require('mongoose');

const HistorySchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    date: { type: String, required: true },     // ISO date string YYYY-MM-DD
    title: { type: String, required: true },    // department / OPD type
    doctor: String,
    diagnosis: String,
    notes: String,
  },
  { timestamps: true }
);

HistorySchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('History', HistorySchema);
