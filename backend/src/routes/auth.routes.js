// ============================================================================
// auth.routes.js -- /api/auth/*
// ============================================================================

const express = require('express');
const authController = require('../controllers/authController');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

// Public routes -- no authenticate middleware, since you need these BEFORE
// you have a token.
router.get('/personas', asyncHandler(authController.getPersonas));
router.post('/login', asyncHandler(authController.login));

module.exports = router;
