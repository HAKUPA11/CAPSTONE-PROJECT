/**
 * doctor.js - Doctor-facing routes for OPD queue and consultations.
 * All routes: protected (JWT) + requireRole('doctor', 'admin')
 *
 * GET   /api/doctor/queue
 * GET   /api/doctor/patients/:id
 * PATCH /api/doctor/patients/:id
 */
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');
const { getQueue, getPatient, updatePatient, setDoctorState } = require('../controllers/doctorController');

router.use(protect, requireRole('doctor', 'admin'));

router.get('/me', (req, res) => res.json(req.user));   // Current doctor's session info
router.patch('/me/state', setDoctorState);              // Doctor sets their active clinic state
router.get('/queue', getQueue);
router.get('/patients/:id', getPatient);
router.patch('/patients/:id', updatePatient);

module.exports = router;
