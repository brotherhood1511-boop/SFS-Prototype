// ============================================================================
// approvals.routes.js -- /api/approvals/*
// ============================================================================

const express = require('express');
const approvalController = require('../controllers/approvalController');
const authenticate = require('../middleware/authenticate');
const attachScope = require('../middleware/attachScope');
const { requireApprover } = require('../middleware/requireScope');
const asyncHandler = require('../utils/asyncHandler');

const router = express.Router();

// Every approvals route requires command authority -- see
// middleware/requireScope.js's requireApprover.
router.use(authenticate, attachScope, requireApprover);

router.get('/', asyncHandler(approvalController.listApprovals));
router.post('/:id/approve', asyncHandler(approvalController.approve));
router.post('/:id/reject', asyncHandler(approvalController.reject));

module.exports = router;
