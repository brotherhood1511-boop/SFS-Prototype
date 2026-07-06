// ============================================================================
// core/stages/readinessEngine.js
//
// The "Readiness Engine" from docs/PRD.md Chapter 7.9. In a full
// implementation this would recompute and STORE a member's overall
// readiness score whenever something that feeds into it changes (a PT
// score, a training completion, ...).
//
// For this milestone, recalculate() is a deliberate no-op: the readiness
// percentage shown on dashboards is instead computed fresh, on every read,
// straight from whatever the latest PT/Training rows say (see
// backend/src/services/memberService.js's estimateReadinessPercent). That
// means there's nothing to "store" yet -- but this stage still exists and
// still gets called at the right point in the pipeline (see
// core/engine/pipeline.js), so wiring in a real stored/weighted formula
// later is a change to this one file, not to the pipeline itself.
// ============================================================================

async function recalculate(memberId) {
  // Intentionally does nothing yet -- see file header.
  return null;
}

module.exports = { recalculate };
