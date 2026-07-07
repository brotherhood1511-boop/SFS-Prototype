// ============================================================================
// events.routes.js -- /api/events/*
// ============================================================================

const express = require('express');
const eventsController = require('../controllers/eventsController');
const authenticate = require('../middleware/authenticate');
const attachScope = require('../middleware/attachScope');
const { requireApprover } = require('../middleware/requireScope');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticate, attachScope);

router.post('/pt-record', asyncHandler(eventsController.submitPtRecord));
router.post('/training-completed', asyncHandler(eventsController.submitTrainingCompletion));
router.post('/recall-info', asyncHandler(eventsController.submitRecallInfo));
// Queue inspector -- command positions only, since it shows everyone's
// pending/processed events, not just the caller's own.
router.get('/', requireApprover, asyncHandler(eventsController.listEvents));

module.exports = router;
