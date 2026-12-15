// Enterprise / government client data model v1, Dec 15 2026.
// Mirrors ~/workspace/leads/enterprise-client-data-dec15/schema-enterprise.sql
// (separate Cloudflare D1 database "lobsang-enterprise").
//
// SEPARATION RULE: enterprise/government clients never mix with local
// automation clients (HighLevel) or candidate records (ATS database).
// Links to the ATS are by ID only: candidateId, publicJobId.
export type OrgType =
  | "enterprise-client" | "government-agency" | "prime-contractor"
  | "staffing-partner" | "other";

export interface Organization {
  id: string;
  name: string;
  orgType: OrgType;
  website?: string;
  domain?: string;
  cityState?: string;
  status: "prospect" | "active" | "inactive" | "do-not-pursue";
  vendorRegistered: boolean;
  vendorId?: string;
  notes?: string;
}

export interface OrgContact {
  id: string;
  organizationId: string;
  fullName: string;
  title?: string;
  email?: string;
  phone?: string;
  roleInDeal?: "buyer" | "technical" | "procurement" | "champion" | "blocker";
  isPrimary: boolean;
}

export type OpportunityStage =
  | "identified" | "qualifying" | "pursue" | "proposal" | "submitted"
  | "shortlisted" | "won" | "lost" | "pass" | "on-hold";

export interface Opportunity {
  id: string;
  organizationId?: string;
  title: string;
  oppType: "staffing" | "project-build" | "rfp" | "rfq" | "subcontract" | "direct-hire";
  stage: OpportunityStage;
  verdict?: "PURSUE" | "MAYBE" | "PASS";
  solicitationNo?: string;
  sourceUrl?: string;
  questionsDeadline?: string;
  submissionDeadline?: string;
  estimatedValueUsd?: number;
  estimatedMarginUsd?: number;
  remoteOk?: "yes" | "no" | "unknown";
  summary?: string;
  nextAction?: string;
  nextActionDue?: string;
  owner?: string;
}

export interface Requisition {
  id: string;
  organizationId?: string;
  opportunityId?: string;
  title: string;
  skills?: string;
  location?: string;
  engagement?: "W2" | "1099" | "C2C";
  // Internal only. Never published on the careers page.
  billRate?: string;
  payRate?: string;
  startDate?: string;
  duration?: string;
  seats: number;
  status: "open" | "on-hold" | "filled" | "closed";
  publicJobId?: string; // slug in ATS jobs table, if published
  clientNamePublishable: boolean; // written permission required
}

export interface Submittal {
  id: string;
  requisitionId?: string;
  organizationId?: string;
  candidateId: string; // ATS database id, resolved in Worker layer
  candidateNameSnapshot?: string;
  candidateApprovedAt: string; // always ask before submitting
  feeTermsRef: string; // written fee agreement reference, required
  submittedAt: string;
  stage: "submitted" | "interviewing" | "offer" | "placed" | "rejected" | "withdrawn";
  outcome?: string;
}

export interface Contract {
  id: string;
  organizationId: string;
  contractType: "msa" | "sow" | "subcontract" | "nda" | "vendor-agreement" | "fee-agreement" | "other";
  title?: string;
  referenceNo?: string;
  status: "draft" | "sent" | "signed" | "active" | "expired" | "terminated";
  signedAt?: string;
  startDate?: string;
  endDate?: string;
  valueUsd?: number;
  rateTerms?: string;
  documentId?: string;
}

export interface ComplianceItem {
  id: string;
  organizationId?: string; // undefined = company-wide
  itemType:
    | "insurance-gl" | "insurance-eo" | "insurance-cyber" | "workers-comp"
    | "certification-dbe" | "certification-mbe" | "certification-sbe"
    | "certification-hub" | "vendor-registration" | "soc2"
    | "background-check" | "w9" | "other";
  status: "missing" | "in-progress" | "active" | "expired" | "not-required";
  provider?: string;
  referenceNo?: string;
  limits?: string;
  effectiveDate?: string;
  expiryDate?: string;
  documentId?: string;
  notes?: string;
}

export type EnterpriseRole = "owner" | "admin" | "recruiter" | "viewer";
