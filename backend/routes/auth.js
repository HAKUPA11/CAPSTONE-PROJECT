/**
 * auth.js - Auth routes.
 * POST /api/auth/login
 * POST /api/auth/register
 * POST /api/auth/otp
 * POST /api/auth/reset
 */
const express = require('express');
const router = express.Router();
const { login, register, requestOtp, resetPassword } = require('../controllers/authController');

router.post('/login', login);
router.post('/register', register);
router.post('/otp', requestOtp);
router.post('/reset', resetPassword);

module.exports = router;
