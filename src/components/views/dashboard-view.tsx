"use client";

import { useMemo } from "react";
import { format, parseISO } from "date-fns";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as ReTooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  ArrowRight,
  Banknote,
  CalendarClock,
  FolderKanban,
  ShieldAlert,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { KpiCard } from "@/components/shared/kpi-card";
import { PhaseChip, SeverityBadge, StatusBadge } from "@/components/shared/badges";
import { useToolkitStore } from "@/lib/store";
import { fmtCurrency, fmtDateShort, daysUntil, STATUS_META, severityScore } from "@/lib/pm-utils";
import type { ProjectStatus } from "@/lib/types";

export function DashboardView() {
  const projects = useToolkitStore((s) => s.projects);
  const milestones = useToolkitStore((s) => s.milestones);
  const risks = useToolkitStore((s) => s.risks);
  const setView = useToolkitStore((s) => s.setView);

  const stats = useMemo(() => {
    const active = projects.filter((p) => p.status !== "completed");
    const activeBudget = active.reduce((sum, p) => sum + p.budget, 0);
    const totalSpend = active.reduce((sum, p) => sum + p.spend, 0);
    const consumedPct = activeBudget > 0 ? Math.round((totalSpend / activeBudget) * 100) : 0;
    const openRisks = risks.filter((r) => r.status !== "closed");
    const criticalRisks = openRisks.filter((r) => severityScore(r) >= 15);
    const atRisk = projects.filter((p) => p.status === "at-risk" || p.status === "late");
    return { active, activeBudget, totalSpend, consumedPct, openRisks, criticalRisks, atRisk };
  }, [projects, risks]);

  const statusData = useMemo(() => {
    const order: ProjectStatus[] = ["on-track", "at-risk", "late", "completed", "planned"];
    return order
      .map((status) => ({
        name: STATUS_META[status].label,
        value: projects.filter((p) => p.status === status).length,
        fill: STATUS_META[status].chart,
      }))
      .filter((d) => d.value > 0);
  }, [projects]);

  const budgetData = useMemo(
    () =>
      stats.active
        .map((p) => ({
          name: p.name.length > 22 ? `${p.name.slice(0, 22)}…` : p.name,
          Budget: p.budget,
          Spend: p.spend,
        }))
        .sort((a, b) => b.Budget - a.Budget),
    [stats.active]
  );

  const upcoming = useMemo(
    () =>
      milestones
        .filter((m) => {
          const project = projects.find((p) => p.id === m.projectId);
          return project && project.status !== "completed" && m.status !== "complete";
        })
        .map((m) => ({ ...m, days: daysUntil(m.date), project: projects.find((p) => p.id === m.projectId)! }))
        .filter((m) => m.days >= -30) // show recent overdue + upcoming
        .sort((a, b) => a.days - b.days)
        .slice(0, 8),
    [milestones, projects]
  );

  const topRisks = useMemo(
    () =>
      risks
        .filter((r) => r.status !== "closed")
        .sort((a, b) => severityScore(b) - severityScore(a))
        .slice(0, 6),
    [risks]
  );

  const totalStatusCount = statusData.reduce((sum, d) => sum + d.value, 0);

  return (
    <div className="flex flex-col gap-6">
      {/* KPI row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          label="Active projects"
          value={String(stats.active.length)}
          sub={`${stats.atRisk.length} needing attention`}
          icon={FolderKanban}
        />
        <KpiCard
          label="Portfolio budget"
          value={fmtCurrency(stats.activeBudget, true)}
          sub={`${fmtCurrency(stats.totalSpend, true)} committed`}
          icon={Banknote}
        />
        <KpiCard
          label="Budget consumed"
          value={`${stats.consumedPct}%`}
          sub="Spend vs. budget on active work"
          icon={ArrowRight}
        />
        <KpiCard
          label="Open risks"
          value={String(stats.openRisks.length)}
          sub={`${stats.criticalRisks.length} scored high or critical`}
          icon={ShieldAlert}
          iconClassName={stats.criticalRisks.length > 0 ? "bg-rose-500/10 text-rose-600 dark:text-rose-400" : undefined}
        />
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Portfolio by status</CardTitle>
            <CardDescription>Share of projects by delivery status</CardDescription>
          </CardHeader>
          <CardContent>
            {totalStatusCount === 0 ? (
              <EmptyChartHint />
            ) : (
              <div className="relative h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius="62%"
                      outerRadius="85%"
                      paddingAngle={2}
                      strokeWidth={0}
                    >
                      {statusData.map((entry) => (
                        <Cell key={entry.name} fill={entry.fill} />
                      ))}
                    </Pie>
                    <ReTooltip
                      contentStyle={{
                        borderRadius: 10,
                        border: "1px solid var(--border)",
                        background: "var(--popover)",
                        color: "var(--popover-foreground)",
                        fontSize: 12,
                      }}
                      formatter={(value, name) => [`${value} project${value === 1 ? "" : "s"}`, name]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-semibold tabular-nums">{totalStatusCount}</span>
                  <span className="text-xs text-muted-foreground">projects</span>
                </div>
              </div>
            )}
            <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1.5">
              {statusData.map((d) => (
                <span key={d.name} className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <span className="h-2 w-2 rounded-full" style={{ background: d.fill }} aria-hidden="true" />
                  {d.name} · {d.value}
                </span>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-base">Budget vs. spend</CardTitle>
            <CardDescription>Active projects, ordered by budget size</CardDescription>
          </CardHeader>
          <CardContent>
            {budgetData.length === 0 ? (
              <EmptyChartHint />
            ) : (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={budgetData} layout="vertical" margin={{ left: 8, right: 16, top: 4, bottom: 4 }} barGap={2}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" horizontal={false} />
                    <XAxis
                      type="number"
                      tickFormatter={(v: number) => fmtCurrency(v, true)}
                      tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <YAxis
                      type="category"
                      dataKey="name"
                      width={150}
                      tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <ReTooltip
                      cursor={{ fill: "var(--accent)", opacity: 0.5 }}
                      contentStyle={{
                        borderRadius: 10,
                        border: "1px solid var(--border)",
                        background: "var(--popover)",
                        color: "var(--popover-foreground)",
                        fontSize: 12,
                      }}
                      formatter={(value: number, name: string) => [fmtCurrency(value), name]}
                    />
                    <Bar dataKey="Budget" fill="var(--chart-5)" radius={[0, 4, 4, 0]} barSize={10} />
                    <Bar dataKey="Spend" fill="var(--chart-1)" radius={[0, 4, 4, 0]} barSize={10} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Milestones + top risks */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CalendarClock className="h-4 w-4 text-primary" aria-hidden="true" />
              Upcoming milestones
            </CardTitle>
            <CardDescription>Due within the next 90 days (overdue shown first)</CardDescription>
          </CardHeader>
          <CardContent className="px-2">
            {upcoming.length === 0 ? (
              <p className="px-3 pb-2 text-sm text-muted-foreground">No upcoming milestones.</p>
            ) : (
              <ScrollArea className="h-64 px-2">
                <ul className="flex flex-col">
                  {upcoming.map((m) => (
                    <li
                      key={m.id}
                      className="flex items-center justify-between gap-3 rounded-lg px-2 py-2.5 hover:bg-muted/50"
                    >
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-medium">{m.name}</span>
                        <span className="truncate text-xs text-muted-foreground">{m.project?.name}</span>
                      </div>
                      <div className="flex shrink-0 flex-col items-end">
                        <span className="text-xs font-medium tabular-nums">{fmtDateShort(m.date)}</span>
                        <DueLabel days={m.days} />
                      </div>
                    </li>
                  ))}
                </ul>
              </ScrollArea>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <AlertTriangle className="h-4 w-4 text-primary" aria-hidden="true" />
              Highest-severity open risks
            </CardTitle>
            <CardDescription>Ranked by probability × impact</CardDescription>
          </CardHeader>
          <CardContent className="px-2">
            {topRisks.length === 0 ? (
              <p className="px-3 pb-2 text-sm text-muted-foreground">No open risks — enjoy it while it lasts.</p>
            ) : (
              <ScrollArea className="h-64 px-2">
                <ul className="flex flex-col">
                  {topRisks.map((r) => (
                    <li
                      key={r.id}
                      className="flex items-center justify-between gap-3 rounded-lg px-2 py-2.5 hover:bg-muted/50"
                    >
                      <div className="flex min-w-0 flex-col">
                        <span className="truncate text-sm font-medium">{r.title}</span>
                        <span className="truncate text-xs text-muted-foreground">
                          {r.code} · {r.owner}
                        </span>
                      </div>
                      <SeverityBadge risk={r} className="shrink-0" />
                    </li>
                  ))}
                </ul>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Portfolio health table */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base">Portfolio health</CardTitle>
            <CardDescription>Active projects at a glance</CardDescription>
          </div>
          <Button variant="outline" size="sm" onClick={() => setView("projects")}>
            All projects
            <ArrowRight className="ml-1 h-3.5 w-3.5" aria-hidden="true" />
          </Button>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead>
                <tr className="border-b text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th scope="col" className="py-2 pr-4 font-medium">Project</th>
                  <th scope="col" className="py-2 pr-4 font-medium">Phase</th>
                  <th scope="col" className="py-2 pr-4 font-medium">Status</th>
                  <th scope="col" className="py-2 pr-4 font-medium w-44">Progress</th>
                  <th scope="col" className="py-2 pr-4 font-medium">Budget used</th>
                  <th scope="col" className="py-2 font-medium">Ends</th>
                </tr>
              </thead>
              <tbody>
                {stats.active.map((p) => (
                  <tr key={p.id} className="border-b last:border-0 hover:bg-muted/40">
                    <td className="py-3 pr-4">
                      <div className="flex flex-col">
                        <span className="font-medium">{p.name}</span>
                        <span className="text-xs text-muted-foreground">{p.client}</span>
                      </div>
                    </td>
                    <td className="py-3 pr-4"><PhaseChip phase={p.phase} /></td>
                    <td className="py-3 pr-4"><StatusBadge status={p.status} /></td>
                    <td className="py-3 pr-4">
                      <div className="flex items-center gap-2">
                        <Progress value={p.progress} className="h-2 w-28" aria-label={`${p.progress}% complete`} />
                        <span className="text-xs tabular-nums text-muted-foreground">{p.progress}%</span>
                      </div>
                    </td>
                    <td className="py-3 pr-4">
                      <span className="tabular-nums">
                        {p.budget > 0 ? Math.round((p.spend / p.budget) * 100) : 0}%
                      </span>
                    </td>
                    <td className="py-3 tabular-nums text-muted-foreground">
                      {(() => {
                        try {
                          return format(parseISO(p.endDate), "d MMM yyyy");
                        } catch {
                          return p.endDate;
                        }
                      })()}
                    </td>
                  </tr>
                ))}
                {stats.active.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-8 text-center text-sm text-muted-foreground">
                      No active projects. Create one from the Projects screen.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function DueLabel({ days }: { days: number }) {
  if (days < 0) return <span className="text-xs font-medium text-rose-600 dark:text-rose-400">overdue</span>;
  if (days === 0) return <span className="text-xs font-medium text-amber-600 dark:text-amber-400">today</span>;
  if (days <= 7) return <span className="text-xs text-muted-foreground">in {days}d</span>;
  return <span className="text-xs text-muted-foreground">in {days}d</span>;
}

function EmptyChartHint() {
  return (
    <div className="flex h-56 items-center justify-center rounded-lg border border-dashed text-sm text-muted-foreground">
      Add projects to see portfolio charts.
    </div>
  );
}
