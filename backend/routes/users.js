/**
 * users.js - User profile routes.
 * PATCH /api/users/:id  — authenticated, own profile only
 */
const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const { updateProfile } = require('../controllers/userController');

router.patch('/:id', protect, updateProfile);

module.exports = router;
