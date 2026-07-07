// ============================================================================
// api/training.js -- calls to /api/training/*
// ============================================================================

import request from './client';

// The shared catalog of TrainingRequirement definitions (e.g. "Cyber
// Awareness Training") -- not scoped to any member, just reference data a
// submission form's dropdown reads from.
export function listTrainingRequirements(token) {
  return request('/training/requirements', { token });
}
