// ============================================================================
// routes/index.js
//
// Combines every resource's router into one, mounted under /api in app.js.
// As new resources are built (dashboard, org tree, approvals, events) their
// routers get required and mounted here too.
// ============================================================================

const express = require('express');
const authRoutes = require('./auth.routes');
const dashboardRoutes = require('./dashboard.routes');
const orgRoutes = require('./org.routes');
const membersRoutes = require('./members.routes');
const eventsRoutes = require('./events.routes');
const approvalsRoutes = require('./approvals.routes');
const trainingRoutes = require('./training.routes');
const recallRosterRoutes = require('./recallRoster.routes');

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/org', orgRoutes);
router.use('/members', membersRoutes);
router.use('/events', eventsRoutes);
router.use('/approvals', approvalsRoutes);
router.use('/training', trainingRoutes);
router.use('/recall-roster', recallRosterRoutes);

module.exports = router;
