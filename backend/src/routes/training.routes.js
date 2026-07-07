// ============================================================================
// training.routes.js -- /api/training/*
// ============================================================================

const express = require('express');
const trainingController = require('../controllers/trainingController');
const authenticate = require('../middleware/authenticate');
const attachScope = require('../middleware/attachScope');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticate, attachScope);

router.get('/requirements', asyncHandler(trainingController.listRequirements));

module.exports = router;
