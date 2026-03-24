import { UserProfile, Scholarship, Program } from "@/types";

export function isEligibleForScholarship(
  profile: UserProfile,
  scholarship: Scholarship
): boolean {
  const { eligibility } = scholarship;

  // Check GPA
  if (profile.gpa < eligibility.minGPA) {
    return false;
  }

  // Check citizenship (empty array means all are eligible)
  if (
    eligibility.citizenship.length > 0 &&
    !eligibility.citizenship.includes(profile.citizenship) &&
    !eligibility.citizenship.includes("All")
  ) {
    return false;
  }

  // Check field of study (empty array means all fields eligible)
  if (
    eligibility.fields.length > 0 &&
    !eligibility.fields.includes(profile.fieldOfStudy) &&
    !eligibility.fields.includes("All")
  ) {
    return false;
  }

  return true;
}

export function meetsMinimumRequirements(
  profile: UserProfile,
  program: Program
): boolean {
  const { requirements } = program;

  // Check GPA
  if (profile.gpa < requirements.minGPA) {
    return false;
  }

  // Check GRE if required
  if (requirements.gre && requirements.greMin) {
    const greScore = profile.testScores.gre;
    if (!greScore || greScore < requirements.greMin) {
      return false;
    }
  }

  // Check GMAT if required
  if (requirements.gmat && requirements.gmatMin) {
    const gmatScore = profile.testScores.gmat;
    if (!gmatScore || gmatScore < requirements.gmatMin) {
      return false;
    }
  }

  // Check language test if required
  if (requirements.languageTest) {
    const hasToefl =
      requirements.toeflMin
        ? (profile.testScores.toefl || 0) >= requirements.toeflMin
        : !!profile.testScores.toefl;
    const hasIelts =
      requirements.ieltsMin
        ? (profile.testScores.ielts || 0) >= requirements.ieltsMin
        : !!profile.testScores.ielts;

    if (!hasToefl && !hasIelts) {
      return false;
    }
  }

  // Check budget
  if (profile.budget > 0 && program.tuition > profile.budget) {
    return false;
  }

  return true;
}

export function matchScore(profile: UserProfile, program: Program): number {
  let score = 0;

  // Field match (highest weight)
  if (
    program.field.toLowerCase().includes(profile.fieldOfStudy.toLowerCase()) ||
    profile.fieldOfStudy.toLowerCase().includes(program.field.toLowerCase())
  ) {
    score += 50;
  }

  // Country preference
  if (profile.preferences.countries.includes(program.country)) {
    score += 20;
  }

  // GPA buffer (how well they exceed minimum)
  const gpaBuffer = profile.gpa - program.requirements.minGPA;
  score += Math.min(gpaBuffer * 10, 20);

  // Budget fit
  if (profile.budget >= program.tuition) {
    score += 10;
  }

  return Math.max(0, score);
}
