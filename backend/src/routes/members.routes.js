// ============================================================================
// members.routes.js -- /api/members/*
// ============================================================================

const express = require('express');
const memberController = require('../controllers/memberController');
const authenticate = require('../middleware/authenticate');
const attachScope = require('../middleware/attachScope');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticate, attachScope);

router.get('/:id', asyncHandler(memberController.getMemberDetail));
router.get('/:id/training', asyncHandler(memberController.getMemberTrainingHistory));

module.exports = router;
