// ============================================================================
// approvals.routes.js -- /api/approvals/*
//
// No blanket requireApprover gate here anymore -- Recall Roster's multi-
// stage chain means Supervisors and Flight Chiefs (not just Commander/
// Chief) can legitimately have something of their own to decide. Per-item
// authorization now lives in approvalController.js instead: legacy (PT/
// Training) requests still require req.scope.canApprove, staged (Recall
// Roster) requests require owning a currently-Pending stage.
// ============================================================================

const express = require('express');
const approvalController = require('../controllers/approvalController');
const authenticate = require('../middleware/authenticate');
const attachScope = require('../middleware/attachScope');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

router.use(authenticate, attachScope);

router.get('/', asyncHandler(approvalController.listApprovals));
router.post('/:id/approve', asyncHandler(approvalController.approve));
router.post('/:id/reject', asyncHandler(approvalController.reject));

module.exports = router;
