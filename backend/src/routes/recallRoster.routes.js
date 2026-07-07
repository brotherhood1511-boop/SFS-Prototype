// ============================================================================
// recallRoster.routes.js -- /api/recall-roster/*
// ============================================================================

const express = require('express');
const recallRosterController = require('../controllers/recallRosterController');
const authenticate = require('../middleware/authenticate');
const attachScope = require('../middleware/attachScope');
const { requireScope } = require('../middleware/requireScope');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

// Squadron-level staff only (Commander, Deputy Commander, Chief, First
// Sergeant, CSS all hold Squadron-scoped positions -- see prisma/seed.js).
router.use(authenticate, attachScope, requireScope('Squadron'));

router.get('/', asyncHandler(recallRosterController.listRecallRoster));

module.exports = router;
