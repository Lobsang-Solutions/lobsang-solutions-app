// Candidate profile v1, Dec 15 2026. Mirrors live careers form fields and
// ~/workspace/leads/ats-candidate-database-dec15/schema.sql (Cloudflare D1).
// Voluntary self-ID is a separate type on purpose: it must never be merged
// into candidate search, shortlists, or client submittals.
export interface CandidateProfile {
  schemaVersion: "lobsang-candidate-v1";
  role: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  authorized: "Yes" | "No" | "";
  sponsorship: "Yes" | "No" | "";
  auth: string; // engagement type: W2 / 1099 / corp-to-corp
  years: string;
  skills: string;
  resumeLink: string;
  linkedin: string;
  availability: string;
  rate: string;
  // Detailed profile, optional, collected once
  currentTitle?: string;
  currentEmployer?: string;
  totalYears?: string;
  education?: string;
  educationDetail?: string;
  certifications?: string;
  employers?: string;
  clearance?: string;
  workPref?: string;
  relocation?: string;
  travel?: string;
  employmentType?: string;
  source?: string;
  accommodation?: string;
  notes?: string;
  referencesConsent: boolean;
  consentContactAndSubmitAfterAsking: boolean;
  voluntarySelfId: VoluntarySelfId;
}

export interface VoluntarySelfId {
  eeoGender?: string;
  eeoRace?: string;
  eeoVeteran?: string;
  eeoDisability?: string;
}

export const CANDIDATE_CSV_COLUMNS = [
  "schemaVersion","submittedAt","role","name","email","phone","location",
  "authorized","sponsorship","auth","years","skills","resumeLink","linkedin",
  "availability","rate","currentTitle","currentEmployer","totalYears",
  "education","educationDetail","certifications","employers","clearance",
  "workPref","relocation","travel","employmentType","source","accommodation",
  "notes","referencesConsent","consentContactAndSubmitAfterAsking",
] as const;

export type VerificationStatus =
  | "unverified" | "email-verified" | "phone-verified"
  | "manually-verified" | "flagged" | "rejected-bot";

export interface CandidateVerification {
  humanAttestation: boolean;
  formCompletionSeconds?: number;
  emailVerifiedAt?: string;
  phoneVerifiedAt?: string;
  verificationStatus: VerificationStatus;
  disposableEmailFlag: boolean;
  botScore?: number; // 0 human .. 100 bot
  reviewStatus: "pending" | "approved" | "needs-info" | "rejected";
}
