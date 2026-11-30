/**
 * admin.js - Admin-only routes for managing doctor accounts.
 * All routes: protected (JWT) + requireRole('admin')
 *
 * GET  /api/admin/doctors
 * POST /api/admin/doctors
 * PATCH /api/admin/doctors/:id
 * POST /api/admin/doctors/:id/reset-password
 */
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { requireRole } = require('../middleware/role');
const {
  listDoctors,
  createDoctor,
  setDoctorActive,
  resetDoctorPassword,
} = require('../controllers/adminController');

// Apply JWT + admin-role guard to every route in this file
router.use(protect, requireRole('admin'));

router.get('/doctors', listDoctors);
router.post('/doctors', createDoctor);
router.patch('/doctors/:id', setDoctorActive);
router.post('/doctors/:id/reset-password', resetDoctorPassword);

module.exports = router;
