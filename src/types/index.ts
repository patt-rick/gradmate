export interface UserProfile {
  gpa: number;
  testScores: {
    gre?: number;
    gmat?: number;
    toefl?: number;
    ielts?: number;
  };
  citizenship: string;
  fieldOfStudy: string;
  budget: number; // Annual tuition budget in USD
  preferences: {
    countries: string[];
    programTypes: string[];
    startDate?: string;
    financialNeed: boolean;
  };
}

export interface TimelineItem {
  programId: string;
  programName: string;
  university: string;
  deadline: string;
  status: "not_started" | "in_progress" | "submitted" | "accepted" | "rejected";
  reminders: boolean;
  notes?: string;
}

export interface UserData {
  uid: string;
  email: string;
  displayName?: string;
  profile?: UserProfile;
  savedPrograms: string[];
  savedScholarships: string[];
  applicationTimeline: TimelineItem[];
  createdAt: string;
  updatedAt: string;
}

export interface ProgramRequirements {
  minGPA: number;
  gre?: boolean;
  greMin?: number;
  gmat?: boolean;
  gmatMin?: number;
  languageTest?: boolean;
  toeflMin?: number;
  ieltsMin?: number;
  prerequisites?: string[];
}

export interface Program {
  id: string;
  name: string;
  university: string;
  country: string;
  field: string;
  tuition: number; // Annual in USD
  ranking?: number;
  requirements: ProgramRequirements;
  deadline: string;
  applicationUrl: string;
  description: string;
  duration?: string;
  degreeType?: "Masters" | "PhD" | "MBA" | "Certificate";
  updatedAt: string;
}

export interface ScholarshipEligibility {
  citizenship: string[]; // Empty array means all citizenships
  minGPA: number;
  financialNeed: boolean;
  fields: string[]; // Empty array means all fields
  maxAge?: number;
}

export interface Scholarship {
  id: string;
  name: string;
  fundingBody: string;
  country: string;
  institution?: string;
  amount: number; // Annual USD
  coverage: string; // "Full", "Partial", "Tuition Only", etc.
  eligibility: ScholarshipEligibility;
  deadline: string;
  applicationUrl: string;
  description: string;
  updatedAt: string;
}

export interface GenerateRequest {
  type: "sop" | "cv";
  userProfile: UserProfile;
  programName?: string;
  university?: string;
  additionalInfo?: string;
}

export interface GenerateResponse {
  content: string;
  disclaimer: string;
}
