/**
 * ai.js - AI summary generation route.
 * POST /api/ai/summary — authenticated users only
 */
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { generateSummary } = require('../controllers/aiController');

router.post('/summary', protect, generateSummary);

module.exports = router;
