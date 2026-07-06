// ============================================================================
// org.routes.js -- /api/org/*
// ============================================================================

const express = require('express');
const orgController = require('../controllers/orgController');
const authenticate = require('../middleware/authenticate');
const attachScope = require('../middleware/attachScope');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticate, attachScope);

router.get('/tree', asyncHandler(orgController.getOrgTree));

module.exports = router;
