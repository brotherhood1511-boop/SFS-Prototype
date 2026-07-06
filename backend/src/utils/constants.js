// ============================================================================
// constants.js
//
// SQLite (our database, via Prisma) has no native "enum" column type, so
// every status/type field in prisma/schema.prisma is stored as a plain
// String. That means the *database* will not stop you from writing an
// invalid value like status: "Bananas" into a PTRecord. Instead, this file
// is the single place that defines which string values are actually valid
// for each field, so the rest of the app (and anyone reading the code) has
// one place to check "what are the allowed values here?"
//
// Nothing in here talks to the database -- it's just shared constant lists,
// used by validation code and by the frontend for things like dropdowns.
// ============================================================================

// Visibility scope levels, from narrowest to broadest. A user's computed
// scope (see services/permissionService.js) is always one of these, and
// requireScope() middleware compares levels using this array's order.
const SCOPE_LEVELS = ['Self', 'Team', 'Flight', 'Squadron', 'Mission', 'System'];

// How a MemberPosition or SupervisorAssignment came to exist. "Primary" is a
// person's main job; "AdditionalDuty" stacks on top of it; "Acting" and
// "Temporary" are time-boxed and expected to have an endDate.
const ASSIGNMENT_TYPES = {
  PRIMARY: 'Primary',
  ADDITIONAL_DUTY: 'AdditionalDuty',
  ACTING: 'Acting',
  TEMPORARY: 'Temporary',
};

// Specifically for SupervisorAssignment.assignmentType (a slightly different
// set of meanings than MemberPosition's -- "Home" is the permanent
// supervisor, "Mission"/"Temporary" cover short-term reassignment).
const SUPERVISOR_ASSIGNMENT_TYPES = {
  HOME: 'Home',
  MISSION: 'Mission',
  TEMPORARY: 'Temporary',
};

// A Member's overall life-cycle status. Members are never deleted --PRD
// Chapter 3.9 -- they just move between these statuses over time.
const MEMBER_STATUSES = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
  TRANSFERRED: 'Transferred',
  SEPARATED: 'Separated',
  RETIRED: 'Retired',
  DECEASED: 'Deceased',
};

// Readiness-style statuses shared by PT/Training/Profiles, and the emoji
// Persona uses to display them consistently everywhere (PRD Chapter 4.13).
const READINESS_STATUSES = {
  CURRENT: 'Current',
  DUE_SOON: 'DueSoon',
  ON_PROFILE: 'OnProfile',
  GRACE_PERIOD: 'GracePeriod',
  OVERDUE: 'Overdue',
  EXEMPT: 'Exempt',
  INACTIVE: 'Inactive',
};

const READINESS_COLORS = {
  Current: '🟢', // green circle
  DueSoon: '🟡', // yellow circle
  GracePeriod: '🟠', // orange circle
  Overdue: '🔴', // red circle
  Inactive: '⚫', // black circle
  OnProfile: '🟠',
  Exempt: '⚫',
};

// Every kind of thing the Core Engine's Event table can represent. Only
// PT_RECORDED has a real rule handler wired up this milestone (see
// core/rules/ptRecorded.js) -- the rest are listed here so the shape of the
// system is visible even though their handlers don't exist yet.
const EVENT_TYPES = {
  PT_RECORDED: 'PT_RECORDED',
  TRAINING_COMPLETED: 'TRAINING_COMPLETED',
  ORDERS_UPLOADED: 'ORDERS_UPLOADED',
  POSITION_CHANGED: 'POSITION_CHANGED',
  SUPERVISOR_CHANGED: 'SUPERVISOR_CHANGED',
  FLIGHT_TRANSFERRED: 'FLIGHT_TRANSFERRED',
  MISSION_ASSIGNED: 'MISSION_ASSIGNED',
};

// Lifecycle of an Event row as it moves through the Core Engine pipeline.
// See backend/src/core/engine/worker.js for exactly when each transition
// happens.
const EVENT_STATUSES = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  PENDING_APPROVAL: 'pending_approval',
  PROCESSED: 'processed',
  REJECTED: 'rejected',
  FAILED: 'failed',
};

// Lifecycle of an ApprovalRequest row. Note this is a simplified version of
// the PRD's full Change Request lifecycle (Draft -> Submitted -> Pending
// Approval -> Approved -> Applied -> Archived): because every ApprovalRequest
// here is created directly by the Core Engine at the moment an event needs
// approval (not hand-drafted by a user first), we skip straight to
// PendingApproval instead of modeling Draft/Submitted separately.
const APPROVAL_STATUSES = {
  PENDING_APPROVAL: 'PendingApproval',
  APPROVED: 'Approved',
  REJECTED: 'Rejected',
  ARCHIVED: 'Archived',
};

const APPROVAL_PRIORITIES = {
  CRITICAL: 'Critical',
  HIGH: 'High',
  NORMAL: 'Normal',
  LOW: 'Low',
};

module.exports = {
  SCOPE_LEVELS,
  ASSIGNMENT_TYPES,
  SUPERVISOR_ASSIGNMENT_TYPES,
  MEMBER_STATUSES,
  READINESS_STATUSES,
  READINESS_COLORS,
  EVENT_TYPES,
  EVENT_STATUSES,
  APPROVAL_STATUSES,
  APPROVAL_PRIORITIES,
};
