/**
 * patient.js - Patient triage and history routes.
 * All routes: protected (JWT)
 *
 * POST /api/patients/:id/submit
 * GET  /api/patients/:id/history
 */
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { submitSummary, getHistory } = require('../controllers/patientController');

router.post('/:id/submit', protect, submitSummary);
router.get('/:id/history', protect, getHistory);

module.exports = router;
