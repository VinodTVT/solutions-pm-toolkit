// ─── Solutions PM Toolkit · domain types ────────────────────────────────────

export type ViewKey =
  | "dashboard"
  | "projects"
  | "timeline"
  | "risks"
  | "resources"
  | "methodology"
  | "case-studies"
  | "about";

export type ProjectStatus = "planned" | "on-track" | "at-risk" | "late" | "completed";

export type DeliveryPhase = "discovery" | "design" | "build" | "deploy" | "optimize";

export type MilestoneStatus = "pending" | "at-risk" | "complete";

export type RiskStatus = "open" | "mitigating" | "closed";

export type RiskCategory =
  | "schedule"
  | "budget"
  | "scope"
  | "resource"
  | "technical"
  | "stakeholder"
  | "vendor";

export interface Milestone {
  id: string;
  projectId: string;
  name: string;
  date: string; // ISO yyyy-mm-dd
  status: MilestoneStatus;
}

export interface Project {
  id: string;
  name: string;
  client: string;
  description: string;
  status: ProjectStatus;
  phase: DeliveryPhase;
  progress: number; // 0-100
  startDate: string; // ISO yyyy-mm-dd
  endDate: string; // ISO yyyy-mm-dd
  budget: number; // USD
  spend: number; // USD
  healthNote?: string;
}

export interface Risk {
  id: string;
  code: string; // display code, e.g. "R-01"
  projectId: string | null; // null = portfolio-level
  title: string;
  category: RiskCategory;
  probability: number; // 1-5
  impact: number; // 1-5
  owner: string;
  mitigation: string;
  status: RiskStatus;
  reviewDate: string; // ISO
}

export interface Allocation {
  projectId: string;
  percent: number; // 0-100+ of the person's capacity
}

export interface Resource {
  id: string;
  name: string;
  role: string;
  capacityHours: number; // hours per week
  allocations: Allocation[];
}

export interface Profile {
  name: string;
  title: string;
  company: string;
  location: string;
  email: string;
  linkedin: string;
  bio: string;
  skills: string[];
  certifications: string[];
}
