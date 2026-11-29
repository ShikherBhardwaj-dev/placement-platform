// Advisory, client-side eligibility hint. The server is the source of truth.
// Returns null when the profile is too incomplete to judge.
export function computeMatch(drive, profile) {
    if (!drive || !profile) return null;
    const e = drive.eligibility || {};
    const reasons = [];

    const cgpa = Number(profile.cgpa);
    if (e.minCgpa != null) {
        if (Number.isNaN(cgpa)) return null; // profile incomplete
        if (cgpa < e.minCgpa) reasons.push(`Needs CGPA ≥ ${e.minCgpa}`);
    }

    if (Array.isArray(e.branches) && e.branches.length) {
        if (!profile.branch) return null;
        const ok = e.branches.some(
            (b) => String(b).trim().toLowerCase() === String(profile.branch).trim().toLowerCase()
        );
        if (!ok) reasons.push(`Open to ${e.branches.join(", ")} only`);
    }

    if (e.maxBacklogs != null && profile.backlogs != null) {
        if (Number(profile.backlogs) > e.maxBacklogs)
            reasons.push(`Max ${e.maxBacklogs} backlogs allowed`);
    }

    const have = new Set((profile.skills || []).map((s) => String(s).trim().toLowerCase()));
    const missingSkills = (e.requiredSkills || []).filter(
        (s) => !have.has(String(s).trim().toLowerCase())
    );
    if (missingSkills.length) {
        reasons.push(`Missing required skills: ${missingSkills.join(', ')}`);
    }

    return { eligible: reasons.length === 0, reasons, missingSkills };
}