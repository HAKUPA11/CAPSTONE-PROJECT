/**
 * User.js - Unified Mongoose schema for all roles: patient, doctor, admin.
 * The `role` field drives which fields are relevant for each account type.
 *
 * Patient fields: name, phone, abha, dob, gender, bloodGroup, address, emergencyPhone
 * Doctor fields:  name, email, department, registrationNo, active, createdBy
 * Admin fields:   name, email
 * All roles:      role, password (bcrypt hashed)
 */
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const UserSchema = new mongoose.Schema(
  {
    // ---- common ----
    role: {
      type: String,
      enum: ['patient', 'doctor', 'admin'],
      required: true,
    },
    name: { type: String, required: true, trim: true },
    password: { type: String, required: true }, // stored as bcrypt hash

    // ---- patient & admin shared: email (optional for patient) ----
    email: { type: String, lowercase: true, trim: true, sparse: true },

    // ---- patient-only fields ----
    phone: { type: String, trim: true, sparse: true },        // digits only, 10 chars
    abha: { type: String, trim: true, default: '' },          // 14-digit ABHA health ID
    dob: { type: String },                                    // YYYY-MM-DD
    gender: { type: String },
    bloodGroup: { type: String, default: '' },
    address: { type: String, default: '' },
    emergencyPhone: { type: String, default: '' },

    // ---- State (Indian state) for routing patient → doctor ----
    // Stored on both patients (their home state) and doctors (their current clinic state)
    state: { type: String, trim: true, default: '' },

    // ---- doctor-only fields ----
    department: { type: String, trim: true },
    registrationNo: { type: String, trim: true },
    active: { type: Boolean, default: true },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }, // admin who created the doctor
  },
  { timestamps: true }
);

// ----- Pre-save hook: hash password before persisting -----
UserSchema.pre('save', async function (next) {
  // Only re-hash if the password field was actually modified
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ----- Instance method: compare a plain-text password against the stored hash -----
UserSchema.methods.matchPassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

// ----- toJSON transform: strip `password` from any serialised output -----
UserSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    delete ret.password; // never expose hash to the client
    return ret;
  },
});

module.exports = mongoose.model('User', UserSchema);
