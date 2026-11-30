/**
 * QueueEntry.js - OPD triage queue record.
 * Created when a patient submits their AI-generated triage summary.
 * Updated by the doctor during consultation (status, notes, diagnosis, etc.).
 *
 * Mirrors the shape produced by patientService.submitSummary in the frontend mock.
 */
const mongoose = require('mongoose');

// ---- Sub-schema: extracted lab result ----
const LabSchema = new mongoose.Schema({
  name: String, value: Number, unit: String,
  low: Number, high: Number,
  flag: { type: String, enum: ['low', 'normal', 'high'] },
}, { _id: false });

// ---- Sub-schema: extracted medication ----
const MedSchema = new mongoose.Schema({
  name: String, dose: String, freq: String,
}, { _id: false });

// ---- Sub-schema: extracted document record ----
const DocumentSchema = new mongoose.Schema({
  id: String,
  type: { type: String, enum: ['prescription', 'lab', 'discharge'] },
  name: String,
  date: String,
  provider: String,
  language: String,
  confidence: Number,
  diagnoses: [String],
  medications: [MedSchema],
  labs: [LabSchema],
  procedures: [String],
}, { _id: false });

// ---- Sub-schema: 9-section clinical summary ----
const SummarySchema = new mongoose.Schema({
  chiefComplaint: String,
  hpi: String,
  pastHistory: String,
  drugAllergy: String,
  family: String,
  personal: String,
  ros: String,
  investigations: String,
  ayush: String,
}, { _id: false });

// ---- Main queue entry schema ----
const QueueEntrySchema = new mongoose.Schema(
  {
    // Link to the registered patient (null for walk-in seed data)
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

    // Patient demographic snapshot at time of submission
    name: { type: String, required: true },
    age: mongoose.Schema.Types.Mixed,  // number or '—'
    gender: String,
    abha: { type: String, default: '' },
    patientState: { type: String, default: '' }, // copied from patient.state at submission time

    // Queue metadata
    department: String,
    token: String,                           // e.g. "E-101" or "A-102"
    priority: { type: String, enum: ['emergency', 'high', 'routine'], default: 'routine' },
    status: { type: String, enum: ['waiting', 'in-consultation', 'completed'], default: 'waiting' },

    // Timestamps set by the system or doctor
    createdAt: { type: Date, default: Date.now },
    completedAt: Date,
    pushedAt: Date,          // when doctor pushed summary to history

    // Doctor interaction fields
    doctorName: String,
    diagnosis: String,
    notes: String,
    pushed: { type: Boolean, default: false },

    // Clinical data
    redFlags: [String],
    summary: SummarySchema,
    documents: [DocumentSchema],
    abnormalLabs: [String],
    interactions: [String],
  },
  { timestamps: false } // we manage createdAt manually to match frontend format
);

// toJSON: expose `id` and drop `_id`/`__v`
QueueEntrySchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

module.exports = mongoose.model('QueueEntry', QueueEntrySchema);
