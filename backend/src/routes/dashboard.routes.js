// ============================================================================
// dashboard.routes.js -- /api/dashboard/*
// ============================================================================

const express = require('express');
const dashboardController = require('../controllers/dashboardController');
const authenticate = require('../middleware/authenticate');
const attachScope = require('../middleware/attachScope');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

// Every route below requires a valid login (authenticate) and a freshly
// computed permission scope (attachScope) before the controller ever runs.
router.use(authenticate, attachScope);

router.get('/me', asyncHandler(dashboardController.getMyDashboard));

module.exports = router;
