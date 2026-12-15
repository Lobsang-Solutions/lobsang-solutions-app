export type JobStatus = 'open' | 'talent-pool';
export interface Job { id:string; title:string; status:JobStatus; statusLabel:string; category:string; type:string; engagement:string; location:string; start:string; summary:string; details:string[]; skills:string[]; datePosted?:string; }
/* Mirrors live /jobs-data.js. Future: fetch from API/CMS, same shape. */
export const JOBS: Job[] = [
  {
    id: "senior-data-engineer-fabric-azure-2027",
    title: "Senior Data Engineer, Microsoft Fabric / Azure",
    status: "open",
    statusLabel: "Open requirement",
    category: "Cloud & Data",
    type: "Contract, 6 months",
    engagement: "C2C / 1099 / W2",
    location: "Remote, United States",
    start: "January 2027",
    summary: "Public-sector data warehouse engagement through a staffing partner. Senior data engineering with Microsoft Fabric and Azure, ETL and lakehouse delivery.",
    details: [
      "10+ years of data engineering experience",
      "Microsoft Fabric and Azure data services",
      "ETL pipelines and lakehouse architecture",
      "Public-sector experience is a plus. CJIS or HIPAA familiarity is a bonus, not a requirement stated to us",
      "Final scope, rate, and interview process are confirmed with the partner before any submittal"
    ],
    skills: ["Microsoft Fabric", "Azure", "ETL", "Lakehouse", "Data Warehouse", "SQL"],
    datePosted: "2026-12-15"
  },
  {
    id: "talent-pool-forward-deployed-ai",
    title: "Forward-Deployed / AI Engineer",
    status: "talent-pool",
    statusLabel: "Talent pool, future roles",
    category: "AI Engineering",
    type: "Contract, project based",
    engagement: "C2C / 1099 / W2",
    location: "Texas & remote, United States",
    start: "As client roles open",
    summary: "Join the talent pool for forward-deployed and AI engineering roles with government and enterprise teams. This is not a guaranteed opening today.",
    details: ["Customer-facing engineering and rapid delivery", "LLM applications, agents, and guardrails", "We contact you when a matching role opens and ask before submitting you"],
    skills: ["AI Agents", "Python", "TypeScript", "APIs", "Customer Delivery"]
  },
  {
    id: "talent-pool-epic-analyst",
    title: "Epic Certified Analyst",
    status: "talent-pool",
    statusLabel: "Talent pool, future roles",
    category: "Healthcare IT",
    type: "Contract, go-live & optimization",
    engagement: "C2C / 1099 / W2",
    location: "Texas & remote, United States",
    start: "As client roles open",
    summary: "Join the talent pool for Epic analyst roles across modules. Tell us your certifications and modules. This is not a guaranteed opening today.",
    details: ["Epic certification in one or more modules", "Build, testing, go-live, or optimization experience", "We contact you when a matching role opens and ask before submitting you"],
    skills: ["Epic", "Healthcare IT", "Go-Live", "Optimization"]
  },
  {
    id: "talent-pool-react-typescript-node",
    title: "React / TypeScript / Node Engineer",
    status: "talent-pool",
    statusLabel: "Talent pool, future roles",
    category: "Software Engineering",
    type: "Contract or contract-to-hire",
    engagement: "C2C / 1099 / W2",
    location: "Austin, Texas & remote, United States",
    start: "As client roles open",
    summary: "Join the talent pool for front-end and full-stack roles. This is not a guaranteed opening today.",
    details: ["React and TypeScript in production", "Node.js APIs and modern front-end tooling", "Accessibility experience is a plus for public-sector work"],
    skills: ["React", "TypeScript", "Node.js", "JavaScript", "Accessibility"]
  },
  {
    id: "talent-pool-cloud-data",
    title: "Cloud / Data Engineer",
    status: "talent-pool",
    statusLabel: "Talent pool, future roles",
    category: "Cloud & Data",
    type: "Contract, project based",
    engagement: "C2C / 1099 / W2",
    location: "Texas & remote, United States",
    start: "As client roles open",
    summary: "Join the talent pool for cloud and data engineering roles. This is not a guaranteed opening today.",
    details: ["Azure, AWS, or GCP data platforms", "Pipelines, warehousing, and analytics engineering", "We contact you when a matching role opens and ask before submitting you"],
    skills: ["Azure", "AWS", "Data Engineering", "SQL", "Pipelines"]
  }
];

/** Distinct categories in first-seen order, for the careers filter. */
export const JOB_CATEGORIES: string[] = [...new Set(JOBS.map((j) => j.category))];

/** Open requirements only. Talent-pool roles never get JobPosting schema. */
export const OPEN_JOBS: Job[] = JOBS.filter((j) => j.status === 'open');
