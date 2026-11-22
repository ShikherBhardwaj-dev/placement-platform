const norm = (s) => String(s).trim().toLowerCase();

exports.checkEligibility = (profile, drive) => {
  const reasons = [];
  const rules = drive.eligibility || {};

  if (rules.minCgpa != null) {
    if (profile.cgpa == null) reasons.push('CGPA is missing in your profile');
    else if (profile.cgpa < rules.minCgpa)
      reasons.push(`CGPA ${profile.cgpa} is below the required ${rules.minCgpa}`);
  }

  if (rules.branches && rules.branches.length) {
    if (!profile.branch) reasons.push('Branch is missing in your profile');
    else if (!rules.branches.map(norm).includes(norm(profile.branch)))
      reasons.push(`Branch ${profile.branch} is not allowed (allowed: ${rules.branches.join(', ')})`);
  }

  if (rules.maxBacklogs != null) {
    if (profile.backlogs == null) reasons.push('Backlogs count is missing in your profile');
    else if (profile.backlogs > rules.maxBacklogs)
      reasons.push(`${profile.backlogs} backlogs exceeds the allowed ${rules.maxBacklogs}`);
  }

  if (rules.requiredSkills && rules.requiredSkills.length) {
    const have = (profile.skills || []).map(norm);
    const missing = rules.requiredSkills.filter((s) => !have.includes(norm(s)));
    if (missing.length) reasons.push(`Missing required skills: ${missing.join(', ')}`);
  }

  return { eligible: reasons.length === 0, reasons };
};