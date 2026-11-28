"use client";

import { useMemo, useState } from "react";
import { CalendarRange, Flag } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { useToolkitStore } from "@/lib/store";
import {
  buildTimelineRange,
  fmtDate,
  pctOfDate,
  pctSpan,
  STATUS_META,
} from "@/lib/pm-utils";
import type { Project } from "@/lib/types";

const MONTH_WIDTH = 108; // px per month
const LABEL_WIDTH = 224; // px for the project name column

export function TimelineView() {
  const projects = useToolkitStore((s) => s.projects);
  const milestones = useToolkitStore((s) => s.milestones);
  const [hideCompleted, setHideCompleted] = useState(false);

  const visible = useMemo(() => {
    const list = hideCompleted
      ? projects.filter((p) => p.status !== "completed")
      : [...projects];
    return list.sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [projects, hideCompleted]);

  const range = useMemo(
    () =>
      buildTimelineRange(
        visible.map((p) => p.startDate),
        visible.map((p) => p.endDate)
      ),
    [visible]
  );

  const chartWidth = range.months.length * MONTH_WIDTH;
  const today = new Date();
  const todayKey = useMemo(() => {
    const t = new Date();
    return `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, "0")}-${String(t.getDate()).padStart(2, "0")}`;
  }, []);

  const showToday =
    range.months.length > 0 &&
    today >= range.start &&
    today <= range.end;

  const monthGridStyle = {
    backgroundImage: `repeating-linear-gradient(to right, var(--border) 0, var(--border) 1px, transparent 1px, transparent ${MONTH_WIDTH}px)`,
  } as React.CSSProperties;

  return (
    <div className="flex flex-col gap-4">
      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <CardTitle className="text-base">Delivery timeline</CardTitle>
            <CardDescription>
              {visible.length} project{visible.length === 1 ? "" : "s"} ·{" "}
              {range.months[0]?.label ?? ""} {range.months[0]?.yearLabel ?? ""} →{" "}
              {range.months[range.months.length - 1]?.label ?? ""}{" "}
              {range.months[range.months.length - 1]?.yearLabel ?? ""}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Switch
              id="hide-completed"
              checked={hideCompleted}
              onCheckedChange={setHideCompleted}
              aria-label="Hide completed projects"
            />
            <Label htmlFor="hide-completed" className="text-sm text-muted-foreground">
              Hide completed
            </Label>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {visible.length === 0 ? (
            <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed py-16 text-center">
              <CalendarRange className="h-6 w-6 text-muted-foreground" aria-hidden="true" />
              <p className="text-sm text-muted-foreground">
                No projects to plot on the timeline yet.
              </p>
            </div>
          ) : (
            <div className="thin-scroll overflow-x-auto">
              <div style={{ minWidth: LABEL_WIDTH + chartWidth }}>
                {/* Header row */}
                <div className="sticky top-0 z-20 flex border-b bg-card/95 backdrop-blur">
                  <div
                    className="sticky left-0 z-30 flex shrink-0 items-center border-r bg-card px-3 py-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground"
                    style={{ width: LABEL_WIDTH }}
                  >
                    Project
                  </div>
                  <div className="relative flex" style={{ width: chartWidth }}>
                    {range.months.map((m, i) => (
                      <div
                        key={m.key}
                        className="flex flex-col items-center justify-center py-1.5 text-[11px] leading-tight"
                        style={{ width: MONTH_WIDTH }}
                      >
                        <span className="font-semibold">{m.label}</span>
                        {(i === 0 || m.label === "Jan") && (
                          <span className="text-[10px] text-muted-foreground">{m.yearLabel}</span>
                        )}
                      </div>
                    ))}
                    {showToday && (
                      <span
                        className="absolute -top-0 z-10 -translate-x-1/2 rounded-full bg-rose-500 px-1.5 py-px text-[9px] font-bold uppercase tracking-wide text-white"
                        style={{ left: pctOfDate(todayKey, range) }}
                      >
                        Today
                      </span>
                    )}
                  </div>
                </div>

                {/* Rows */}
                {visible.map((p) => (
                  <TimelineRow
                    key={p.id}
                    project={p}
                    milestones={milestones.filter((m) => m.projectId === p.id)}
                    range={range}
                    showToday={showToday}
                    todayKey={todayKey}
                    monthGridStyle={monthGridStyle}
                  />
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 rounded-xl border bg-card px-4 py-3 text-xs text-muted-foreground">
        <span className="font-medium text-foreground">Legend</span>
        {(Object.keys(STATUS_META) as (keyof typeof STATUS_META)[]).map((s) => (
          <span key={s} className="inline-flex items-center gap-1.5">
            <span className={cn("h-2.5 w-5 rounded", STATUS_META[s].bar)} aria-hidden="true" />
            {STATUS_META[s].label}
          </span>
        ))}
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block size-2.5 rotate-45 rounded-[2px] border border-amber-500 bg-amber-400" aria-hidden="true" />
          Milestone
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="inline-block h-3 w-0.5 border-l-2 border-dashed border-rose-500" aria-hidden="true" />
          Today
        </span>
      </div>
    </div>
  );
}

function TimelineRow({
  project,
  milestones,
  range,
  showToday,
  todayKey,
  monthGridStyle,
}: {
  project: Project;
  milestones: { id: string; name: string; date: string; status: string }[];
  range: ReturnType<typeof buildTimelineRange>;
  showToday: boolean;
  todayKey: string;
  monthGridStyle: React.CSSProperties;
}) {
  const left = pctOfDate(project.startDate, range);
  const width = pctSpan(project.startDate, project.endDate, range);

  return (
    <div className="flex border-b last:border-0 hover:bg-muted/30">
      <div
        className="sticky left-0 z-10 flex w-56 shrink-0 flex-col justify-center gap-0.5 border-r bg-card px-3 py-2.5"
        style={{ width: LABEL_WIDTH }}
      >
        <span className="truncate text-sm font-medium" title={project.name}>
          {project.name}
        </span>
        <span className="truncate text-[11px] text-muted-foreground">{project.client}</span>
      </div>
      <div
        className="relative h-[52px] shrink-0"
        style={{ width: chartWidthOf(range), ...monthGridStyle }}
      >
        {/* Today line */}
        {showToday && (
          <div
            className="absolute inset-y-0 z-[5] border-l-2 border-dashed border-rose-500/60"
            style={{ left: `${pctOfDate(todayKey, range)}%` }}
            aria-hidden="true"
          />
        )}

        {/* Bar */}
        <div
          className={cn(
            "absolute top-1/2 z-[6] h-6 -translate-y-1/2 rounded-md shadow-sm ring-1 ring-inset ring-black/10",
            STATUS_META[project.status].bar
          )}
          style={{ left: `${left}%`, width: `${Math.max(width, 1.2)}%` }}
          title={`${project.name} · ${fmtDate(project.startDate)} → ${fmtDate(project.endDate)} · ${project.progress}% complete`}
        >
          <div
            className="h-full rounded-md bg-black/25"
            style={{ width: `${project.progress}%` }}
            aria-hidden="true"
          />
        </div>

        {/* Milestones */}
        {milestones.map((m) => (
          <span
            key={m.id}
            className={cn(
              "absolute top-1/2 z-[7] size-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 rounded-[2px]",
              m.status === "complete"
                ? "bg-emerald-600"
                : m.status === "at-risk"
                  ? "bg-amber-500"
                  : "border-2 border-muted-foreground/70 bg-card"
            )}
            style={{ left: `${pctOfDate(m.date, range)}%` }}
            title={`${m.name} · ${fmtDate(m.date)}${m.status !== "pending" ? ` · ${m.status}` : ""}`}
          />
        ))}
      </div>
    </div>
  );
}

function chartWidthOf(range: ReturnType<typeof buildTimelineRange>): number {
  return range.months.length * MONTH_WIDTH;
}
