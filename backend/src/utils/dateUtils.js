// ============================================================================
// dateUtils.js
//
// Small date-math helpers shared across services. Kept dependency-free
// (no date library) since the calculations Persona needs for this
// milestone are simple -- just "how many whole years between two dates."
// ============================================================================

// Returns someone's current age in whole years, given their date of birth.
// Used for the member profile summary (PRD Chapter 3, "Age (Automatically
// Calculated)").
function calculateAge(dateOfBirth) {
  const dob = new Date(dateOfBirth);
  const now = new Date();
  let age = now.getFullYear() - dob.getFullYear();
  const hasHadBirthdayThisYear =
    now.getMonth() > dob.getMonth() ||
    (now.getMonth() === dob.getMonth() && now.getDate() >= dob.getDate());
  if (!hasHadBirthdayThisYear) {
    age -= 1;
  }
  return age;
}

// Same idea, but for "years of service" -- counts whole years since a given
// start date (e.g. date entered service).
function calculateYearsSince(date) {
  return calculateAge(date);
}

module.exports = {
  calculateAge,
  calculateYearsSince,
};
