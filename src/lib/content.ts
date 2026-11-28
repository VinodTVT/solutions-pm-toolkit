// ─── Solutions PM Toolkit · playbook content (static reference) ─────────────
import type { DeliveryPhase } from "./types";

export interface PhaseContent {
  key: DeliveryPhase;
  label: string;
  tagline: string;
  objective: string;
  activities: string[];
  artifacts: string[];
  gate: string;
  exitCriteria: string[];
  watchouts: string[];
}

export const METHODOLOGY_PHASES: PhaseContent[] = [
  {
    key: "discovery",
    label: "Discovery & Alignment",
    tagline: "Frame the problem before funding the solution.",
    objective:
      "Build a shared, evidence-based understanding of the business problem, constraints and success criteria — before committing to any solution.",
    activities: [
      "Stakeholder mapping and structured interviews",
      "Current-state process and systems assessment",
      "Pain-point and value-opportunity analysis",
      "High-level solution options and feasibility check",
      "Business case and funding model",
    ],
    artifacts: [
      "Stakeholder map & RACI",
      "Current-state assessment",
      "Business case",
      "Project charter",
      "High-level roadmap",
    ],
    gate: "Charter Gate",
    exitCriteria: [
      "Problem statement, scope and success KPIs signed off",
      "Sponsor, budget and team confirmed",
      "Top risks and assumptions captured in the RAID log",
    ],
    watchouts: [
      "Solution bias — jumping to a tool before understanding the problem",
      "Unclear or multiple sponsors",
      "Success metrics without baselines",
    ],
  },
  {
    key: "design",
    label: "Solution Design",
    tagline: "Choose the shape of the solution deliberately.",
    objective:
      "Turn the agreed problem into an approved, buildable solution blueprint with a realistic delivery and sourcing plan.",
    activities: [
      "Requirements elaboration and prioritization (MoSCoW)",
      "Solution architecture and integration design",
      "Build vs. buy vs. partner evaluation",
      "Delivery plan and release strategy",
      "RAID baseline and estimation with assumptions",
    ],
    artifacts: [
      "Solution blueprint",
      "Priorized requirements backlog",
      "Vendor / SOW selection pack",
      "Delivery plan & estimate",
      "RAID log baseline",
    ],
    gate: "Design Authority Gate",
    exitCriteria: [
      "Blueprint approved by the architecture board",
      "Backlog prioritized, sized and accepted by the business",
      "Vendors contracted or shortlisted with clear decision dates",
      "Plan baselined with schedule and cost contingency",
    ],
    watchouts: [
      "Requirements gold-plating",
      "Single-vendor dependency without an exit path",
      "Estimates produced without stated assumptions",
    ],
  },
  {
    key: "build",
    label: "Build & Integrate",
    tagline: "Deliver in increments, prove value early.",
    objective:
      "Deliver the solution in short, reviewable increments with continuous quality, integration and risk visibility.",
    activities: [
      "Agile execution in sprints or increments",
      "Continuous integration and test automation",
      "Environment readiness and data-migration rehearsals",
      "Sprint reviews and steering-committee cadence",
      "Scope change control",
    ],
    artifacts: [
      "Working increments",
      "Sprint review records",
      "Test and defect reports",
      "Migration rehearsal results",
      "Updated RAID log & forecast",
    ],
    gate: "Readiness Gate (Go / No-Go)",
    exitCriteria: [
      "Acceptance criteria met for scoped increments",
      "Performance and security testing passed",
      "Migration and rollback rehearsed successfully",
      "Support, training and comms plans ready",
    ],
    watchouts: [
      "Integration left until the end",
      "Unrealistic test data",
      "Scope creep smuggled in through the backlog",
    ],
  },
  {
    key: "deploy",
    label: "Deploy & Adopt",
    tagline: "A rollout is a change exercise, not just a release.",
    objective:
      "Move the solution into production and make sure people actually use it — rollout, training and hypercare.",
    activities: [
      "Staged rollout waves",
      "End-user training and communication campaigns",
      "Production cutover and verification",
      "Hypercare and incident response",
      "Benefits-tracking setup",
    ],
    artifacts: [
      "Rollout & communications plan",
      "Training completion dashboard",
      "Cutover & rollback plan",
      "Hypercare exit report",
    ],
    gate: "Hypercare Exit Gate",
    exitCriteria: [
      "Ticket volumes and severity within agreed thresholds",
      "Key users trained and confident (adoption metrics live)",
      "Benefits tracking running with a named owner",
      "Support handed to run teams with runbooks",
    ],
    watchouts: [
      "Treating go-live as the finish line",
      "One big-bang cutover without a rehearsal",
      "No adoption metrics defined",
    ],
  },
  {
    key: "optimize",
    label: "Optimize & Realize Value",
    tagline: "Harvest the benefits you promised.",
    objective:
      "Confirm the business case is realized, stabilize operations and feed lessons back into the delivery system.",
    activities: [
      "Benefits realization vs. the business case",
      "Performance and cost tuning",
      "Operational handover and runbook finalization",
      "Lessons-learned retrospective",
      "Backlog of improvement ideas for the portfolio",
    ],
    artifacts: [
      "Benefits realization report",
      "Runbook & operations handover pack",
      "Lessons-learned register",
      "Closure report and team release",
    ],
    gate: "Benefits Realization Review",
    exitCriteria: [
      "Benefits measured against baseline with variance explained",
      "Actions agreed where benefits fall short",
      "Team released and recognized",
      "Lessons logged where future programs will find them",
    ],
    watchouts: [
      "Declaring success on the delivery date alone",
      "No post-go measurement data",
      "Lessons learned that never get reused",
    ],
  },
];

export interface CaseStudy {
  id: string;
  title: string;
  context: string;
  role: string;
  situation: string;
  approach: { phase: string; detail: string }[];
  outcomes: { value: string; label: string }[];
  lessons: string[];
}

// Sample case studies — illustrative content. Replace with your own delivery stories.
export const CASE_STUDIES: CaseStudy[] = [
  {
    id: "cs-1",
    title: "Omnichannel Retail Platform Rescue",
    context: "Regional retail group · 9 months in, go-live at risk",
    role: "Program recovery lead for a struggling omnichannel commerce program.",
    situation:
      "A 14-month commerce replatforming program was nine months in: the integration partner was behind on every release train, defect escape rates were climbing, and the steering committee had lost confidence in the forecast.",
    approach: [
      { phase: "Reset", detail: "Two-week honest re-baseline: real progress vs. plan, burn-down of wishful scope" },
      { phase: "Re-plan", detail: "Release trains re-cut around a minimum lovable launch scope; gold-plating moved to a post-launch backlog" },
      { phase: "Joint delivery office", detail: "Daily vendor-side stand-up, shared KPI wall, weekly steering with decision SLA" },
      { phase: "Quality gates", detail: "Definition-of-done hardened; automated regression pack before each train exit" },
    ],
    outcomes: [
      { value: "3 mo", label: "to re-baselined go-live (met)" },
      { value: "-68%", label: "defect escape rate at launch" },
      { value: "0", label: "P1 incidents in first 30 days" },
    ],
    lessons: [
      "Reset early — a credible three-month recovery beats a heroic original plan nobody believes",
      "Contract for outcomes and decision velocity, not headcount",
      "A shared KPI wall does more for vendor alignment than any status deck",
    ],
  },
  {
    id: "cs-2",
    title: "Post-Merger IT Consolidation",
    context: "Two financial-services firms · merger integration",
    role: "Delivery lead for the IT workstream of a merger integration.",
    situation:
      "Two firms with duplicate CRM, ERP and data-centre estates needed to consolidate within the synergy timeline set by the deal model — while both businesses kept trading.",
    approach: [
      { phase: "Discovery", detail: "90-day joint current-state assessment with architects from both legacy organizations" },
      { phase: "Sequencing", detail: "Consolidation waves ranked by risk and synergy value, not by organizational politics" },
      { phase: "Co-owned design authority", detail: "One design board with named decision-makers from both sides, weekly cadence" },
      { phase: "Stabilize & hand over", detail: "Runbooks and hypercare before each retirement, so operations never broke stride" },
    ],
    outcomes: [
      { value: "11", label: "legacy systems retired" },
      { value: "-31%", label: "annual run cost of the merged stack" },
      { value: "0", label: "regulatory reporting breaches" },
    ],
    lessons: [
      "Culture integration is a workstream, not a side effect",
      "Data quality owns the calendar — retirement dates follow data readiness, not wishes",
      "Name the decision-makers; a merger's worst enemy is decision latency",
    ],
  },
  {
    id: "cs-3",
    title: "SaaS Vendor Migration at Scale",
    context: "Global services firm · 4,500 seats",
    role: "Program manager for a legacy on-prem tool to SaaS migration.",
    situation:
      "A legacy on-prem collaboration suite had to be replaced before contract expiry, with data-residency constraints across three regions and 4,500 daily users who could not afford downtime.",
    approach: [
      { phase: "Wave design", detail: "Migration waves by region and residency domain, each with a rehearsed rollback" },
      { phase: "Champion network", detail: "120 local champions trained ahead of each wave — first-line support came from peers" },
      { phase: "Value-first cleanup", detail: "Migrated value, not features: 60% of legacy configurations were retired before moving" },
      { phase: "Hypercare rotations", detail: "Follow-the-sun support for the first two weeks after every wave" },
    ],
    outcomes: [
      { value: "87%", label: "weekly active adoption by day 30" },
      { value: "6 wks", label: "to normalize support volumes" },
      { value: "-42%", label: "license & run cost vs. legacy" },
    ],
    lessons: [
      "Budget adoption as a first-class cost — training is not a rounding error",
      "Migrate value, not features — every legacy feature you copy is technical debt you chose",
      "A rehearsed rollback turns a scary cutover into a routine deployment",
    ],
  },
];

export const SKILL_SUGGESTIONS = [
  "Stakeholder Management",
  "Vendor Management",
  "Benefits Realization",
  "OKRs & KPIs",
  "Financial Modelling",
  "Agile Coaching",
  "Program Governance",
  "Product Ownership",
];
