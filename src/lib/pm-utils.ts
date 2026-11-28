// ─── Solutions PM Toolkit · shared helpers ─────────────────────────────────
import {
  addMonths,
  differenceInCalendarDays,
  endOfMonth,
  format,
  isBefore,
  parseISO,
  startOfMonth,
} from "date-fns";
import type { DeliveryPhase, ProjectStatus, RiskCategory, RiskStatus, Risk } from "./types";

export function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

// ── formatting ──────────────────────────────────────────────────────────────

export function fmtCurrency(n: number, compact = false): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
    ...(compact ? { notation: "compact", compactDisplay: "short" } : {}),
  }).format(n);
}

export function fmtPercent(n: number): string {
  return `${Math.round(n)}%`;
}

export function fmtDate(iso: string): string {
  try {
    return format(parseISO(iso), "d MMM yyyy");
  } catch {
    return iso;
  }
}

export function fmtDateShort(iso: string): string {
  try {
    return format(parseISO(iso), "d MMM");
  } catch {
    return iso;
  }
}

export function todayISO(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function daysUntil(iso: string): number {
  try {
    return differenceInCalendarDays(parseISO(iso), new Date());
  } catch {
    return 0;
  }
}

// ── status / phase metadata ─────────────────────────────────────────────────

export const STATUS_META: Record<ProjectStatus, { label: string; chip: string; dot: string; bar: string; chart: string }> = {
  planned: {
    label: "Planned",
    chip: "border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
    dot: "bg-slate-400",
    bar: "bg-slate-400",
    chart: "var(--chart-5)",
  },
  "on-track": {
    label: "On Track",
    chip: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
    dot: "bg-emerald-500",
    bar: "bg-emerald-500",
    chart: "var(--chart-2)",
  },
  "at-risk": {
    label: "At Risk",
    chip: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
    dot: "bg-amber-500",
    bar: "bg-amber-500",
    chart: "var(--chart-3)",
  },
  late: {
    label: "Late",
    chip: "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300",
    dot: "bg-rose-500",
    bar: "bg-rose-500",
    chart: "var(--chart-4)",
  },
  completed: {
    label: "Completed",
    chip: "border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-900 dark:bg-teal-950 dark:text-teal-300",
    dot: "bg-teal-500",
    bar: "bg-teal-500",
    chart: "var(--chart-1)",
  },
};

export const PHASE_ORDER: DeliveryPhase[] = ["discovery", "design", "build", "deploy", "optimize"];

export const PHASE_META: Record<DeliveryPhase, { label: string; dot: string }> = {
  discovery: { label: "Discovery", dot: "bg-slate-400" },
  design: { label: "Design", dot: "bg-amber-400" },
  build: { label: "Build", dot: "bg-teal-500" },
  deploy: { label: "Deploy", dot: "bg-emerald-500" },
  optimize: { label: "Optimize", dot: "bg-rose-400" },
};

export const CATEGORY_META: Record<RiskCategory, string> = {
  schedule: "Schedule",
  budget: "Budget",
  scope: "Scope",
  resource: "Resource",
  technical: "Technical",
  stakeholder: "Stakeholder",
  vendor: "Vendor",
};

export const RISK_STATUS_META: Record<RiskStatus, { label: string; chip: string }> = {
  open: {
    label: "Open",
    chip: "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300",
  },
  mitigating: {
    label: "Mitigating",
    chip: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
  },
  closed: {
    label: "Closed",
    chip: "border-slate-200 bg-slate-50 text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300",
  },
};

// ── risk scoring ────────────────────────────────────────────────────────────

export type SeverityBand = "low" | "medium" | "high" | "critical";

export const SEVERITY_META: Record<SeverityBand, { label: string; chip: string }> = {
  low: {
    label: "Low",
    chip: "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300",
  },
  medium: {
    label: "Medium",
    chip: "border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300",
  },
  high: {
    label: "High",
    chip: "border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-900 dark:bg-orange-950 dark:text-orange-300",
  },
  critical: {
    label: "Critical",
    chip: "border-rose-200 bg-rose-50 text-rose-800 dark:border-rose-900 dark:bg-rose-950 dark:text-rose-300",
  },
};

export function severityScore(r: Pick<Risk, "probability" | "impact">): number {
  return r.probability * r.impact;
}

export function severityBand(score: number): SeverityBand {
  if (score >= 17) return "critical";
  if (score >= 10) return "high";
  if (score >= 5) return "medium";
  return "low";
}

// ── gantt timeline helpers ───────────────────────────────────────────────────

export interface MonthCol {
  key: string;
  label: string; // "Nov"
  yearLabel: string; // "2026"
  start: Date;
  end: Date;
  days: number;
}

export interface TimelineRange {
  start: Date; // first day of first month
  end: Date; // last day of last month
  totalDays: number;
  months: MonthCol[];
}

export function buildTimelineRange(startISOs: string[], endISOs: string[]): TimelineRange {
  const starts = startISOs.map((iso) => parseISO(iso)).filter((d) => !Number.isNaN(d.getTime()));
  const ends = endISOs.map((iso) => parseISO(iso)).filter((d) => !Number.isNaN(d.getTime()));
  const today = new Date();
  if (starts.length === 0) starts.push(today);
  if (ends.length === 0) ends.push(addMonths(today, 6));

  let min = starts[0];
  for (const d of starts) if (isBefore(d, min)) min = d;
  if (isBefore(today, min)) min = today;

  let max = ends[0];
  for (const d of ends) if (isBefore(max, d)) max = d;
  if (isBefore(max, min)) max = addMonths(min, 3);

  const rangeStart = startOfMonth(min);
  const rangeEnd = endOfMonth(max);

  const months: MonthCol[] = [];
  let cursor = rangeStart;
  while (isBefore(cursor, rangeEnd)) {
    const mStart = startOfMonth(cursor);
    const mEnd = endOfMonth(cursor);
    months.push({
      key: format(mStart, "yyyy-MM"),
      label: format(mStart, "MMM"),
      yearLabel: format(mStart, "yyyy"),
      start: mStart,
      end: mEnd,
      days: differenceInCalendarDays(mEnd, mStart) + 1,
    });
    cursor = addMonths(mStart, 1);
  }

  return {
    start: rangeStart,
    end: rangeEnd,
    totalDays: Math.max(1, differenceInCalendarDays(rangeEnd, rangeStart) + 1),
    months,
  };
}

/** Percent position (0-100) of a date within a timeline range. */
export function pctOfDate(iso: string, range: TimelineRange): number {
  try {
    const d = parseISO(iso);
    const from = differenceInCalendarDays(d, range.start);
    return Math.min(100, Math.max(0, (from / range.totalDays) * 100));
  } catch {
    return 0;
  }
}

export function pctSpan(startISO: string, endISO: string, range: TimelineRange): number {
  try {
    const a = parseISO(startISO);
    const b = parseISO(endISO);
    const days = Math.max(1, differenceInCalendarDays(b, a) + 1);
    return Math.min(100, (days / range.totalDays) * 100);
  } catch {
    return 5;
  }
}

// ── misc ────────────────────────────────────────────────────────────────────

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}
