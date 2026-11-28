import { cn } from "@/lib/utils";
import {
  PHASE_META,
  RISK_STATUS_META,
  SEVERITY_META,
  STATUS_META,
  severityBand,
  severityScore,
} from "@/lib/pm-utils";
import type { DeliveryPhase, ProjectStatus, Risk, RiskStatus } from "@/lib/types";

export function StatusBadge({
  status,
  className,
}: {
  status: ProjectStatus;
  className?: string;
}) {
  const meta = STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        meta.chip,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} aria-hidden="true" />
      {meta.label}
    </span>
  );
}

export function PhaseChip({ phase, className }: { phase: DeliveryPhase; className?: string }) {
  const meta = PHASE_META[phase];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-border bg-muted/60 px-2.5 py-0.5 text-xs font-medium text-muted-foreground",
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full", meta.dot)} aria-hidden="true" />
      {meta.label}
    </span>
  );
}

export function SeverityBadge({
  risk,
  className,
}: {
  risk: Pick<Risk, "probability" | "impact">;
  className?: string;
}) {
  const score = severityScore(risk);
  const band = severityBand(score);
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold tabular-nums",
        SEVERITY_META[band].chip,
        className
      )}
      title={`Probability ${risk.probability} × Impact ${risk.impact} = ${score} (${SEVERITY_META[band].label})`}
    >
      {score} · {SEVERITY_META[band].label}
    </span>
  );
}

export function RiskStatusBadge({ status, className }: { status: RiskStatus; className?: string }) {
  const meta = RISK_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
        meta.chip,
        className
      )}
    >
      {meta.label}
    </span>
  );
}
